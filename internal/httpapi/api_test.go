package httpapi_test

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/json"
	"encoding/pem"
	"net/http"
	"net/http/httptest"
	"os"
	"regexp"
	"strings"
	"testing"
	"time"

	"github.com/go-jose/go-jose/v4"
	"github.com/go-jose/go-jose/v4/jwt"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"

	"github.com/milankatira/use-popup/internal/httpapi"
	"github.com/milankatira/use-popup/internal/store"
)

type object = map[string]any

// testAuth checks real signed tokens but does not ask Clerk for the email address.
type testAuth struct{ *httpapi.Clerk }

func (testAuth) Email(_ context.Context, id string) (*string, error) {
	email := id + "@example.com"
	return &email, nil
}

type env struct {
	t       *testing.T
	handler http.Handler
	key     *rsa.PrivateKey
	db      *mongo.Database
}

// setup uses a new database on the replica set at TEST_DATABASE_URL and drops it afterwards.
func setup(t *testing.T) *env {
	t.Helper()
	base := os.Getenv("TEST_DATABASE_URL")
	if base == "" {
		t.Skip("set TEST_DATABASE_URL to a MongoDB replica set, such as mongodb://localhost:27017/?directConnection=true")
	}
	name := "usepopup_test_" + bson.NewObjectID().Hex()
	address, query, _ := strings.Cut(base, "?")
	uri := strings.TrimRight(address, "/") + "/" + name + "?" + query

	s, err := store.Connect(uri)
	must(t, err)
	client, err := mongo.Connect(options.Client().ApplyURI(uri))
	must(t, err)
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()
	must(t, client.Ping(ctx, nil))
	t.Cleanup(func() {
		_ = client.Database(name).Drop(context.Background())
		_ = client.Disconnect(context.Background())
		_ = s.Close(context.Background())
	})

	key, err := rsa.GenerateKey(rand.Reader, 2048)
	must(t, err)
	public, err := x509.MarshalPKIXPublicKey(&key.PublicKey)
	must(t, err)
	clerk, err := httpapi.NewClerk(httpapi.ClerkConfig{
		SecretKey: "sk_test_x", JWTKey: string(pem.EncodeToMemory(&pem.Block{Type: "PUBLIC KEY", Bytes: public})),
		AuthorizedParties: []string{"https://app.example.com"},
	})
	must(t, err)
	httpapi.Use(s, testAuth{clerk})
	return &env{t, routes(), key, client.Database(name)}
}

// routes repeats the folders in src/app/api, which only Next.js can serve.
func routes() http.Handler {
	mux := http.NewServeMux()
	for pattern, handler := range map[string]http.HandlerFunc{
		"GET /api/websites/{id}":            httpapi.PublicWebsite,
		"PATCH /api/websites/{id}/settings": httpapi.UpdateTiming,
		"PUT /api/me":                       httpapi.CreateUser,
		"GET /api/me/websites":              httpapi.ListWebsites,
		"POST /api/me/websites":             httpapi.CreateWebsite,
		"GET /api/me/websites/{id}":         httpapi.GetWebsite,
		"DELETE /api/me/websites/{id}":      httpapi.DeleteWebsite,
		"GET /api/me/websites/{id}/popups":  httpapi.ListPopups,
		"POST /api/me/websites/{id}/popups": httpapi.CreatePopup,
		"PATCH /api/me/popups/{id}":         httpapi.UpdatePopup,
		"DELETE /api/me/popups/{id}":        httpapi.DeletePopup,
	} {
		mux.HandleFunc(pattern, handler)
	}
	return mux
}

func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}

func (e *env) token(user string, expires time.Duration, party string, key *rsa.PrivateKey) string {
	signer, err := jose.NewSigner(jose.SigningKey{Algorithm: jose.RS256, Key: key}, nil)
	must(e.t, err)
	token, err := jwt.Signed(signer).Claims(object{
		"sub": user, "iss": "https://clerk.example.com", "azp": party, "sid": "sess_1",
		"iat": time.Now().Add(-time.Minute).Unix(), "exp": time.Now().Add(expires).Unix(),
	}).Serialize()
	must(e.t, err)
	return token
}

func (e *env) send(token, method, path, body string) (int, object) {
	e.t.Helper()
	r := httptest.NewRequest(method, path, bytes.NewBufferString(body))
	if token != "" {
		r.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	e.handler.ServeHTTP(w, r)
	var result object
	if err := json.Unmarshal(w.Body.Bytes(), &result); err != nil {
		e.t.Fatalf("%s %s: %d is not JSON: %q", method, path, w.Code, w.Body)
	}
	return w.Code, result
}

func (e *env) want(status int, token, method, path, body string) object {
	e.t.Helper()
	got, result := e.send(token, method, path, body)
	if got != status || result["success"] != (status < 300) {
		e.t.Fatalf("%s %s %s: got %d %v, want %d", method, path, body, got, result, status)
	}
	return result
}

func (e *env) signUp(user string) string {
	e.t.Helper()
	token := e.token(user, time.Minute, "https://app.example.com", e.key)
	e.want(200, token, "PUT", "/api/me", "")
	return token
}

func data(result object) object { return result["data"].(object) }

func TestSignInIsRequired(t *testing.T) {
	e := setup(t)
	other, err := rsa.GenerateKey(rand.Reader, 2048)
	must(t, err)
	tokens := map[string]string{
		"missing":       "",
		"garbage":       "abc",
		"expired":       e.token("u", -30*time.Second, "https://app.example.com", e.key),
		"other key":     e.token("u", time.Minute, "https://app.example.com", other),
		"other website": e.token("u", time.Minute, "https://evil.example.com", e.key),
	}
	id := bson.NewObjectID().Hex()
	routes := [][2]string{
		{"PUT", "/api/me"}, {"GET", "/api/me/websites"}, {"POST", "/api/me/websites"},
		{"GET", "/api/me/websites/" + id}, {"DELETE", "/api/me/websites/" + id},
		{"PATCH", "/api/websites/" + id + "/settings"},
		{"GET", "/api/me/websites/" + id + "/popups"}, {"POST", "/api/me/websites/" + id + "/popups"},
		{"PATCH", "/api/me/popups/" + id}, {"DELETE", "/api/me/popups/" + id},
	}
	for name, token := range tokens {
		for _, route := range routes {
			if status, _ := e.send(token, route[0], route[1], "{}"); status != 401 {
				t.Errorf("%s token, %s %s: got %d, want 401", name, route[0], route[1], status)
			}
		}
	}
	e.want(403, e.token("no account", time.Minute, "", e.key), "GET", "/api/me/websites", "")
}

func TestUserIsCreatedOnce(t *testing.T) {
	e := setup(t)
	token := e.token("ann", time.Minute, "https://app.example.com", e.key)
	first := data(e.want(200, token, "PUT", "/api/me", ""))
	second := data(e.want(200, token, "PUT", "/api/me", ""))
	if first["id"] != second["id"] || first["email"] != "ann@example.com" || first["externalId"] != "ann" {
		t.Fatalf("got %v, then %v", first, second)
	}
}

func TestWebsitesAndPopups(t *testing.T) {
	e := setup(t)
	ann, bob := e.signUp("ann"), e.signUp("bob")

	if list := e.want(200, ann, "GET", "/api/me/websites", "")["data"].([]any); len(list) != 0 {
		t.Fatalf("new account has websites: %v", list)
	}
	site := data(e.want(201, ann, "POST", "/api/me/websites", `{"name":" Shop ","domain":"shop.test","startDelay":500}`))
	if site["name"] != "Shop" || site["startDelay"] != 500.0 || site["messageInterval"] != 2000.0 || site["hideAfter"] != 26000.0 || site["icon"] != nil {
		t.Fatalf("website: %v", site)
	}
	if !regexp.MustCompile(`^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$`).MatchString(site["createdAt"].(string)) {
		t.Errorf("createdAt: %v", site["createdAt"])
	}
	e.want(409, bob, "POST", "/api/me/websites", `{"name":"Copy","domain":"shop.test"}`)
	for _, body := range []string{`{"name":"a"}`, `{"name":" ","domain":"b"}`, `{"name":"a","domain":"b","hideAfter":0}`, `{"name":"a","domain":"b","hideAfter":3000000000}`, `{`} {
		e.want(400, ann, "POST", "/api/me/websites", body)
	}

	path := "/api/me/websites/" + site["id"].(string)
	settings := "/api/websites/" + site["id"].(string) + "/settings"
	changed := e.want(200, ann, "PATCH", settings, `{"hideAfter":9000}`)["website"].(object)
	if changed["hideAfter"] != 9000.0 || changed["startDelay"] != 500.0 {
		t.Fatalf("timing: %v", changed)
	}
	e.want(400, ann, "PATCH", settings, `{"startDelay":0}`)

	e.want(400, ann, "POST", path+"/popups", `{"title":""}`)
	e.want(400, ann, "POST", path+"/popups", `{"timeAgo":1}`)
	e.want(400, ann, "POST", path+"/popups", `{"title":"a","imageUrl":"javascript:alert(1)"}`)
	popup := data(e.want(201, ann, "POST", path+"/popups", `{"title":"First","description":"Text","imageUrl":"https://x.test/a.png","timeAgo":60000}`))
	e.want(201, ann, "POST", path+"/popups", `{"title":"Second"}`)
	popupPath := "/api/me/popups/" + popup["id"].(string)
	edited := data(e.want(200, ann, "PATCH", popupPath, `{"title":"Edited","imageUrl":""}`))
	if edited["title"] != "Edited" || edited["imageUrl"] != "" || edited["description"] != "Text" || edited["timeAgo"] != 60000.0 {
		t.Fatalf("popup: %v", edited)
	}
	list := e.want(200, ann, "GET", path+"/popups", "")["data"].([]any)
	if len(list) != 2 || list[0].(object)["title"] != "Second" || list[0].(object)["description"] != nil {
		t.Fatalf("popups: %v", list)
	}

	// Bob can reach none of it.
	e.want(404, bob, "GET", path, "")
	e.want(404, bob, "PATCH", settings, `{"hideAfter":1}`)
	e.want(404, bob, "DELETE", path, "")
	e.want(404, bob, "POST", path+"/popups", `{"title":"x"}`)
	e.want(404, bob, "PATCH", popupPath, `{"title":"x"}`)
	e.want(404, bob, "PATCH", popupPath, `{}`)
	e.want(404, bob, "DELETE", popupPath, "")
	if list := e.want(200, bob, "GET", path+"/popups", "")["data"].([]any); len(list) != 0 {
		t.Fatalf("bob sees %v", list)
	}

	public := e.want(200, "", "GET", "/api/websites/"+site["id"].(string), "")["website"].(object)
	if len(public["popups"].([]any)) != 2 || public["hideAfter"] != 9000.0 || public["visitorStats"] == nil {
		t.Fatalf("public: %v", public)
	}

	e.want(200, ann, "DELETE", popupPath, "")
	e.want(404, ann, "DELETE", popupPath, "")
	e.want(200, ann, "DELETE", path, "")
	e.want(404, "", "GET", "/api/websites/"+site["id"].(string), "")
	if left, err := e.db.Collection("Popup").CountDocuments(t.Context(), bson.D{}); err != nil || left != 0 {
		t.Fatalf("%d popups left, %v", left, err)
	}
	e.want(404, "", "GET", "/api/websites/not-an-id", "")
}

// Records written before a field existed must still load.
func TestOldDocuments(t *testing.T) {
	e := setup(t)
	id := bson.NewObjectID()
	_, err := e.db.Collection("Website").InsertOne(t.Context(), bson.M{
		"_id": id, "name": "Old", "domain": "old.test", "userId": bson.NewObjectID(), "hideAfter": int64(7000), "createdAt": time.Now(), "updatedAt": time.Now(),
	})
	must(t, err)
	website := e.want(200, "", "GET", "/api/websites/"+id.Hex(), "")["website"].(object)
	if website["startDelay"] != 1200.0 || website["hideAfter"] != 7000.0 || len(website["popups"].([]any)) != 0 {
		t.Fatalf("website: %v", website)
	}
}

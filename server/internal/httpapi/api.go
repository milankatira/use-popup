// Package httpapi serves the REST API used by the dashboard and the embed widget.
package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"net/url"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"

	"github.com/milankatira/use-popup/server/internal/store"
)

const (
	maxBody        = 1 << 20
	requestTimeout = 15 * time.Second
)

// Auth is implemented by Clerk. Email is only needed the first time a user signs in.
type Auth interface {
	Require(http.Handler) http.Handler
	Email(ctx context.Context, externalID string) (*string, error)
}

type api struct {
	store *store.Store
	auth  Auth
}

func New(s *store.Store, auth Auth) http.Handler {
	a := &api{store: s, auth: auth}
	mux := http.NewServeMux()

	mux.HandleFunc("GET /healthz", a.health)
	mux.HandleFunc("OPTIONS /api/", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })

	// The embed widget on customer websites calls this one. Keep its path and response as they are.
	mux.HandleFunc("GET /api/websites/{id}", a.publicWebsite)

	signedIn := func(pattern string, h http.HandlerFunc) { mux.Handle(pattern, auth.Require(h)) }
	signedIn("PUT /api/me", a.createUser)

	account := func(pattern string, h func(http.ResponseWriter, *http.Request, *store.User)) {
		signedIn(pattern, a.withUser(h))
	}
	account("GET /api/me/websites", a.listWebsites)
	account("POST /api/me/websites", a.createWebsite)
	account("GET /api/me/websites/{id}", a.getWebsite)
	account("DELETE /api/me/websites/{id}", a.deleteWebsite)
	account("PATCH /api/websites/{id}/settings", a.updateTiming)
	account("GET /api/me/websites/{id}/popups", a.listPopups)
	account("POST /api/me/websites/{id}/popups", a.createPopup)
	account("PATCH /api/me/popups/{id}", a.updatePopup)
	account("DELETE /api/me/popups/{id}", a.deletePopup)

	return logged(recovered(cors(limited(mux))))
}

func (a *api) health(w http.ResponseWriter, r *http.Request) {
	if err := a.store.Ping(r.Context()); err != nil {
		a.error(w, r, err)
		return
	}
	reply(w, http.StatusOK, map[string]any{"success": true})
}

func (a *api) publicWebsite(w http.ResponseWriter, r *http.Request) {
	id, ok := pathID(w, r, "Website")
	if !ok {
		return
	}
	website, err := a.store.PublicWebsite(r.Context(), id)
	a.send(w, r, http.StatusOK, "website", website, err, "Website")
}

func (a *api) createUser(w http.ResponseWriter, r *http.Request) {
	id := externalID(r.Context())
	user, err := a.store.UserByExternalID(r.Context(), id)
	if errors.Is(err, store.ErrNotFound) {
		var email *string
		if email, err = a.auth.Email(r.Context(), id); err == nil {
			user, err = a.store.CreateUser(r.Context(), id, email)
		}
	}
	a.send(w, r, http.StatusOK, "data", user, err, "User")
}

func (a *api) withUser(next func(http.ResponseWriter, *http.Request, *store.User)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, err := a.store.UserByExternalID(r.Context(), externalID(r.Context()))
		switch {
		case errors.Is(err, store.ErrNotFound):
			fail(w, http.StatusForbidden, "Your account is not set up yet. Sign in again.")
		case err != nil:
			a.error(w, r, err)
		default:
			next(w, r, user)
		}
	}
}

func (a *api) listWebsites(w http.ResponseWriter, r *http.Request, user *store.User) {
	websites, err := a.store.Websites(r.Context(), user.ID)
	a.send(w, r, http.StatusOK, "data", websites, err, "Website")
}

func (a *api) getWebsite(w http.ResponseWriter, r *http.Request, user *store.User) {
	id, ok := pathID(w, r, "Website")
	if !ok {
		return
	}
	website, err := a.store.Website(r.Context(), user.ID, id)
	a.send(w, r, http.StatusOK, "data", website, err, "Website")
}

type timingBody struct {
	StartDelay      *int32 `json:"startDelay"`
	MessageInterval *int32 `json:"messageInterval"`
	HideAfter       *int32 `json:"hideAfter"`
}

// valid rejects 0 as well: the widget reads it as "not set" and uses its own default.
func (t timingBody) valid() bool {
	for _, ms := range []*int32{t.StartDelay, t.MessageInterval, t.HideAfter} {
		if ms != nil && *ms < 1 {
			return false
		}
	}
	return true
}

const badTiming = "Times must be above 0 milliseconds."

func (a *api) createWebsite(w http.ResponseWriter, r *http.Request, user *store.User) {
	var body struct {
		Name   string `json:"name"`
		Domain string `json:"domain"`
		timingBody
	}
	if !read(w, r, &body) {
		return
	}
	name, domain := strings.TrimSpace(body.Name), strings.TrimSpace(body.Domain)
	if name == "" || domain == "" {
		fail(w, http.StatusBadRequest, "Enter a name and a domain.")
		return
	}
	if !body.valid() {
		fail(w, http.StatusBadRequest, badTiming)
		return
	}
	website, err := a.store.CreateWebsite(r.Context(), user.ID, store.NewWebsite{
		Name: name, Domain: domain,
		StartDelay: body.StartDelay, MessageInterval: body.MessageInterval, HideAfter: body.HideAfter,
	})
	a.send(w, r, http.StatusCreated, "data", website, err, "Website")
}

func (a *api) updateTiming(w http.ResponseWriter, r *http.Request, user *store.User) {
	id, ok := pathID(w, r, "Website")
	if !ok {
		return
	}
	var body timingBody
	if !read(w, r, &body) {
		return
	}
	if !body.valid() {
		fail(w, http.StatusBadRequest, badTiming)
		return
	}
	website, err := a.store.UpdateTiming(r.Context(), user.ID, id, store.Timing(body))
	a.send(w, r, http.StatusOK, "website", website, err, "Website")
}

func (a *api) deleteWebsite(w http.ResponseWriter, r *http.Request, user *store.User) {
	id, ok := pathID(w, r, "Website")
	if !ok {
		return
	}
	a.send(w, r, http.StatusOK, "", nil, a.store.DeleteWebsite(r.Context(), user.ID, id), "Website")
}

func (a *api) listPopups(w http.ResponseWriter, r *http.Request, user *store.User) {
	id, ok := pathID(w, r, "Website")
	if !ok {
		return
	}
	popups, err := a.store.Popups(r.Context(), user.ID, id)
	a.send(w, r, http.StatusOK, "data", popups, err, "Website")
}

type popupBody struct {
	Title       *string `json:"title"`
	Description *string `json:"description"`
	ImageURL    *string `json:"imageUrl"`
	TimeAgo     *int32  `json:"timeAgo"`
}

func (p popupBody) problem() string {
	switch {
	case p.Title != nil && strings.TrimSpace(*p.Title) == "":
		return "Enter a title."
	case p.TimeAgo != nil && *p.TimeAgo < 0:
		return "The age cannot be below 0."
	case p.ImageURL != nil && *p.ImageURL != "" && !isWebAddress(*p.ImageURL):
		return "The picture address must start with https:// or http://."
	}
	return ""
}

func isWebAddress(text string) bool {
	address, err := url.Parse(text)
	return err == nil && address.Host != "" && (address.Scheme == "https" || address.Scheme == "http")
}

func (a *api) createPopup(w http.ResponseWriter, r *http.Request, user *store.User) {
	id, ok := pathID(w, r, "Website")
	if !ok {
		return
	}
	var body popupBody
	if !read(w, r, &body) {
		return
	}
	if body.Title == nil {
		body.Title = new(string)
	}
	if problem := body.problem(); problem != "" {
		fail(w, http.StatusBadRequest, problem)
		return
	}
	input := store.NewPopup{Title: *body.Title, Description: body.Description, ImageURL: body.ImageURL}
	if body.TimeAgo != nil {
		input.TimeAgo = *body.TimeAgo
	}
	popup, err := a.store.CreatePopup(r.Context(), user.ID, id, input)
	a.send(w, r, http.StatusCreated, "data", popup, err, "Website")
}

func (a *api) updatePopup(w http.ResponseWriter, r *http.Request, user *store.User) {
	id, ok := pathID(w, r, "Popup")
	if !ok {
		return
	}
	var body popupBody
	if !read(w, r, &body) {
		return
	}
	if problem := body.problem(); problem != "" {
		fail(w, http.StatusBadRequest, problem)
		return
	}
	popup, err := a.store.UpdatePopup(r.Context(), user.ID, id, store.PopupChanges(body))
	a.send(w, r, http.StatusOK, "data", popup, err, "Popup")
}

func (a *api) deletePopup(w http.ResponseWriter, r *http.Request, user *store.User) {
	id, ok := pathID(w, r, "Popup")
	if !ok {
		return
	}
	a.send(w, r, http.StatusOK, "", nil, a.store.DeletePopup(r.Context(), user.ID, id), "Popup")
}

// pathID treats a malformed id as one that does not exist.
func pathID(w http.ResponseWriter, r *http.Request, what string) (bson.ObjectID, bool) {
	id, err := bson.ObjectIDFromHex(r.PathValue("id"))
	if err != nil {
		fail(w, http.StatusNotFound, what+" not found")
	}
	return id, err == nil
}

func read(w http.ResponseWriter, r *http.Request, body any) bool {
	err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(body)
	if err == nil {
		return true
	}
	var tooLarge *http.MaxBytesError
	if errors.As(err, &tooLarge) {
		fail(w, http.StatusRequestEntityTooLarge, "The request is too large.")
	} else {
		fail(w, http.StatusBadRequest, "The request is not valid JSON for this address.")
	}
	return false
}

// send writes {"success": true, key: value}, or the response that fits the error.
func (a *api) send(w http.ResponseWriter, r *http.Request, status int, key string, value any, err error, what string) {
	switch {
	case errors.Is(err, store.ErrNotFound):
		fail(w, http.StatusNotFound, what+" not found")
	case errors.Is(err, store.ErrDomainTaken):
		fail(w, http.StatusConflict, "This domain is already added. Use a different domain.")
	case err != nil:
		a.error(w, r, err)
	default:
		body := map[string]any{"success": true}
		if key != "" {
			body[key] = value
		}
		reply(w, status, body)
	}
}

// error logs the cause and keeps it out of the response.
func (a *api) error(w http.ResponseWriter, r *http.Request, err error) {
	slog.ErrorContext(r.Context(), "request failed", "method", r.Method, "path", r.URL.Path, "error", err)
	fail(w, http.StatusInternalServerError, "Something went wrong. Try again.")
}

func fail(w http.ResponseWriter, status int, message string) {
	reply(w, status, map[string]any{"success": false, "error": message})
}

func reply(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Error("response was not written", "error", err)
	}
}

// cors is open because the widget runs on any website. Private routes need a bearer token, never a cookie.
func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Access-Control-Allow-Origin", "*")
		h.Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		h.Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		next.ServeHTTP(w, r)
	})
}

func limited(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), requestTimeout)
		defer cancel()
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func recovered(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if cause := recover(); cause != nil {
				slog.Error("panic", "method", r.Method, "path", r.URL.Path, "cause", cause)
				fail(w, http.StatusInternalServerError, "Something went wrong. Try again.")
			}
		}()
		next.ServeHTTP(w, r)
	})
}

type statusWriter struct {
	http.ResponseWriter
	status int
}

func (w *statusWriter) WriteHeader(status int) {
	w.status = status
	w.ResponseWriter.WriteHeader(status)
}

func logged(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		sw := &statusWriter{ResponseWriter: w, status: http.StatusOK}
		next.ServeHTTP(sw, r)
		slog.Info("request", "method", r.Method, "path", r.URL.Path, "status", sw.status, "ms", time.Since(start).Milliseconds())
	})
}

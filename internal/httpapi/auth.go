package httpapi

import (
	"context"
	"fmt"
	"net/http"

	"github.com/clerk/clerk-sdk-go/v2"
	clerkhttp "github.com/clerk/clerk-sdk-go/v2/http"
	"github.com/clerk/clerk-sdk-go/v2/jwks"
	"github.com/clerk/clerk-sdk-go/v2/user"
)

type ClerkConfig struct {
	SecretKey string
	// JWTKey is the instance's public key in PEM format. Without it the keys are fetched from Clerk and cached.
	JWTKey string
	// AuthorizedParties are the origins that may send tokens. Empty allows any origin of the Clerk instance.
	AuthorizedParties []string
}

// Clerk verifies session tokens and looks up email addresses.
type Clerk struct {
	verify func(http.Handler) http.Handler
	users  *user.Client
}

func NewClerk(config ClerkConfig) (*Clerk, error) {
	client := &clerk.ClientConfig{BackendConfig: clerk.BackendConfig{Key: clerk.String(config.SecretKey)}}
	options := []clerkhttp.AuthorizationOption{
		clerkhttp.JWKSClient(jwks.NewClient(client)),
		clerkhttp.AuthorizedPartyMatches(config.AuthorizedParties...),
		clerkhttp.AuthorizationFailureHandler(http.HandlerFunc(unauthorized)),
	}
	if config.JWTKey != "" {
		if _, err := clerk.JSONWebKeyFromPEM(config.JWTKey); err != nil {
			return nil, fmt.Errorf("CLERK_JWT_KEY: %w", err)
		}
		options = append(options, clerkhttp.JSONWebKey(config.JWTKey))
	}
	return &Clerk{verify: clerkhttp.WithHeaderAuthorization(options...), users: user.NewClient(client)}, nil
}

// Require lets a request through only with a valid session token.
func (c *Clerk) Require(next http.Handler) http.Handler {
	return c.verify(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if externalID(r.Context()) == "" {
			unauthorized(w, r)
			return
		}
		next.ServeHTTP(w, r)
	}))
}

func externalID(ctx context.Context) string {
	if claims, ok := clerk.SessionClaimsFromContext(ctx); ok && claims != nil {
		return claims.Subject
	}
	return ""
}

// Email returns the primary address, or the first one, or nil when the account has none.
func (c *Clerk) Email(ctx context.Context, externalID string) (*string, error) {
	account, err := c.users.Get(ctx, externalID)
	if err != nil {
		return nil, err
	}
	for _, address := range account.EmailAddresses {
		if account.PrimaryEmailAddressID != nil && address.ID == *account.PrimaryEmailAddressID {
			return &address.EmailAddress, nil
		}
	}
	if len(account.EmailAddresses) > 0 {
		return &account.EmailAddresses[0].EmailAddress, nil
	}
	return nil, nil
}

func unauthorized(w http.ResponseWriter, _ *http.Request) {
	fail(w, http.StatusUnauthorized, "Unauthorized")
}

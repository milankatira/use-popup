package httpapi

import (
	"errors"
	"os"
	"strings"
	"sync"

	"github.com/milankatira/use-popup/internal/store"
)

var (
	mu     sync.Mutex
	shared *api
)

// current connects on the first request and is reused by all routes, which share one process.
// A failure is not kept, so the next request tries again.
func current() (*api, error) {
	mu.Lock()
	defer mu.Unlock()
	if shared != nil {
		return shared, nil
	}

	databaseURL, secretKey := os.Getenv("DATABASE_URL"), os.Getenv("CLERK_SECRET_KEY")
	if databaseURL == "" || secretKey == "" {
		return nil, errors.New("set DATABASE_URL and CLERK_SECRET_KEY")
	}
	auth, err := NewClerk(ClerkConfig{
		SecretKey:         secretKey,
		JWTKey:            strings.ReplaceAll(os.Getenv("CLERK_JWT_KEY"), `\n`, "\n"),
		AuthorizedParties: strings.FieldsFunc(os.Getenv("CLERK_AUTHORIZED_PARTIES"), func(r rune) bool { return r == ',' || r == ' ' }),
	})
	if err != nil {
		return nil, err
	}
	db, err := store.Connect(databaseURL)
	if err != nil {
		return nil, err
	}
	shared = &api{store: db, auth: auth}
	return shared, nil
}

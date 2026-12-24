package httpapi

import "github.com/milankatira/use-popup/internal/store"

// Use replaces the shared connection in tests.
func Use(s *store.Store, auth Auth) { shared = &api{store: s, auth: auth} }

// Command server runs the usePopup API.
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/joho/godotenv"

	"github.com/milankatira/use-popup/server/internal/httpapi"
	"github.com/milankatira/use-popup/server/internal/store"
)

func main() {
	if err := run(); err != nil {
		slog.Error("server stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	// For local work, share the env files of the Next.js app. Variables already set win.
	for _, file := range []string{"../.env.local", "../.env"} {
		if err := godotenv.Load(file); err != nil && !errors.Is(err, os.ErrNotExist) {
			return err
		}
	}
	databaseURL, secretKey := os.Getenv("DATABASE_URL"), os.Getenv("CLERK_SECRET_KEY")
	if databaseURL == "" || secretKey == "" {
		return errors.New("set DATABASE_URL and CLERK_SECRET_KEY")
	}

	auth, err := httpapi.NewClerk(httpapi.ClerkConfig{
		SecretKey:         secretKey,
		JWTKey:            strings.ReplaceAll(os.Getenv("CLERK_JWT_KEY"), `\n`, "\n"),
		AuthorizedParties: strings.FieldsFunc(os.Getenv("CLERK_AUTHORIZED_PARTIES"), func(r rune) bool { return r == ',' || r == ' ' }),
	})
	if err != nil {
		return err
	}

	db, err := store.Connect(databaseURL)
	if err != nil {
		return err
	}
	defer func() {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = db.Close(ctx)
	}()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// Popups on customer websites matter more than an index, so a failure here does not stop the server.
	indexCtx, cancel := context.WithTimeout(ctx, 20*time.Second)
	if err := db.EnsureIndexes(indexCtx); err != nil {
		slog.Error("indexes were not checked", "error", err)
	}
	cancel()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	server := &http.Server{
		Addr:              ":" + port,
		Handler:           httpapi.New(db, auth),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       2 * time.Minute,
	}

	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	slog.Info("listening", "port", port)

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	shutdownCtx, cancelShutdown := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelShutdown()
	return server.Shutdown(shutdownCtx)
}

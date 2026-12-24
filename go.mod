module github.com/milankatira/use-popup

go 1.27.0

toolchain go1.27.5

ignore (
	// Some npm packages ship Go files.
	./node_modules
	// Folder names such as [id] stop go commands. Next.js compiles these files itself.
	./src
)

require (
	github.com/clerk/clerk-sdk-go/v2 v2.12.0
	github.com/go-jose/go-jose/v4 v4.1.6
	go.mongodb.org/mongo-driver/v2 v2.11.0
)

require (
	github.com/klauspost/compress v1.20.3 // indirect
	github.com/xdg-go/scram v1.4.0 // indirect
	github.com/xdg-go/stringprep v1.0.4 // indirect
	github.com/youmark/pkcs8 v0.0.0-20240726163527-a2c0da244d78 // indirect
	golang.org/x/crypto v0.62.0 // indirect
	golang.org/x/net v0.65.0 // indirect
	golang.org/x/sync v0.25.0 // indirect
	golang.org/x/text v0.45.0 // indirect
)

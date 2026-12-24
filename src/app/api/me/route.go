package route

import (
	"net/http"

	"github.com/milankatira/use-popup/internal/httpapi"
)

func PUT(w http.ResponseWriter, r *http.Request) { httpapi.CreateUser(w, r) }

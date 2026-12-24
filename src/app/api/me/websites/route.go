package route

import (
	"net/http"

	"github.com/milankatira/use-popup/internal/httpapi"
)

func GET(w http.ResponseWriter, r *http.Request) { httpapi.ListWebsites(w, r) }

func POST(w http.ResponseWriter, r *http.Request) { httpapi.CreateWebsite(w, r) }

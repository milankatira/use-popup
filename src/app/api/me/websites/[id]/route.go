package route

import (
	"net/http"

	"github.com/milankatira/use-popup/internal/httpapi"
)

func GET(w http.ResponseWriter, r *http.Request) { httpapi.GetWebsite(w, r) }

func DELETE(w http.ResponseWriter, r *http.Request) { httpapi.DeleteWebsite(w, r) }

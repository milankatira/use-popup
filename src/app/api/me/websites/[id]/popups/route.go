package route

import (
	"net/http"

	"github.com/milankatira/use-popup/internal/httpapi"
)

func GET(w http.ResponseWriter, r *http.Request) { httpapi.ListPopups(w, r) }

func POST(w http.ResponseWriter, r *http.Request) { httpapi.CreatePopup(w, r) }

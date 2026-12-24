package route

import (
	"net/http"

	"github.com/milankatira/use-popup/internal/httpapi"
)

func PATCH(w http.ResponseWriter, r *http.Request) { httpapi.UpdatePopup(w, r) }

func DELETE(w http.ResponseWriter, r *http.Request) { httpapi.DeletePopup(w, r) }

package route

import (
	"net/http"

	"github.com/milankatira/use-popup/internal/httpapi"
)

func PATCH(w http.ResponseWriter, r *http.Request) { httpapi.UpdateTiming(w, r) }

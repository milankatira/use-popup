package route

import (
	"net/http"

	"github.com/milankatira/use-popup/internal/httpapi"
)

// The embed widget on customer websites calls this. Keep the path and the response as they are.
func GET(w http.ResponseWriter, r *http.Request) { httpapi.PublicWebsite(w, r) }

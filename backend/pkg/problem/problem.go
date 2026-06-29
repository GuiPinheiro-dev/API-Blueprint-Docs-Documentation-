// Package problem implements RFC 7807 Problem Details for HTTP APIs.
// https://www.rfc-editor.org/rfc/rfc7807
package problem

import (
	"encoding/json"
	"net/http"
)

const (
	ContentType = "application/problem+json"

	TypeValidation   = "https://automarket.api/problems/validation-error"
	TypeUnauthorized = "https://automarket.api/problems/unauthorized"
	TypeForbidden    = "https://automarket.api/problems/forbidden"
	TypeNotFound     = "https://automarket.api/problems/not-found"
	TypeConflict     = "https://automarket.api/problems/conflict"
	TypeInternal     = "https://automarket.api/problems/internal-error"
	TypeBadRequest   = "https://automarket.api/problems/bad-request"
)

// Detail represents an RFC 7807 Problem Detail object.
type Detail struct {
	Type       string `json:"type"`
	Title      string `json:"title"`
	Status     int    `json:"status"`
	Detail     string `json:"detail"`
	Instance   string `json:"instance,omitempty"`
	// Extensions for validation errors
	Errors     []FieldError `json:"errors,omitempty"`
}

// FieldError describes a single validation failure.
type FieldError struct {
	Field   string `json:"field"`
	Message string `json:"message"`
	Value   any    `json:"value,omitempty"`
}

func New(problemType, title string, status int, detail, instance string) *Detail {
	return &Detail{
		Type:     problemType,
		Title:    title,
		Status:   status,
		Detail:   detail,
		Instance: instance,
	}
}

func NotFound(resource, instance string) *Detail {
	return &Detail{
		Type:     TypeNotFound,
		Title:    "Resource Not Found",
		Status:   http.StatusNotFound,
		Detail:   resource + " was not found.",
		Instance: instance,
	}
}

func Unauthorized(detail, instance string) *Detail {
	return &Detail{
		Type:     TypeUnauthorized,
		Title:    "Unauthorized",
		Status:   http.StatusUnauthorized,
		Detail:   detail,
		Instance: instance,
	}
}

func Forbidden(detail, instance string) *Detail {
	return &Detail{
		Type:     TypeForbidden,
		Title:    "Forbidden",
		Status:   http.StatusForbidden,
		Detail:   detail,
		Instance: instance,
	}
}

func Conflict(detail, instance string) *Detail {
	return &Detail{
		Type:     TypeConflict,
		Title:    "Conflict",
		Status:   http.StatusConflict,
		Detail:   detail,
		Instance: instance,
	}
}

func BadRequest(detail, instance string) *Detail {
	return &Detail{
		Type:     TypeBadRequest,
		Title:    "Bad Request",
		Status:   http.StatusBadRequest,
		Detail:   detail,
		Instance: instance,
	}
}

func Internal(instance string) *Detail {
	return &Detail{
		Type:     TypeInternal,
		Title:    "Internal Server Error",
		Status:   http.StatusInternalServerError,
		Detail:   "An unexpected error occurred. Please try again later.",
		Instance: instance,
	}
}

func Validation(detail, instance string, errs []FieldError) *Detail {
	return &Detail{
		Type:     TypeValidation,
		Title:    "Validation Error",
		Status:   http.StatusUnprocessableEntity,
		Detail:   detail,
		Instance: instance,
		Errors:   errs,
	}
}

// Write serializes the problem detail and writes it to the response writer.
func (p *Detail) Write(w http.ResponseWriter) {
	w.Header().Set("Content-Type", ContentType)
	w.WriteHeader(p.Status)
	_ = json.NewEncoder(w).Encode(p)
}

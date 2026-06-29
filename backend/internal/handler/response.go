package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/go-playground/validator/v10"
	"github.com/guivalen/automarket-api/pkg/problem"
)

var validate = validator.New(validator.WithRequiredStructEnabled())

func JSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func decodeAndValidate(r *http.Request, dst any) []problem.FieldError {
	if err := json.NewDecoder(r.Body).Decode(dst); err != nil {
		return nil // will be caught as bad request before this
	}
	errs := validate.Struct(dst)
	if errs == nil {
		return nil
	}

	var fieldErrs []problem.FieldError
	for _, e := range errs.(validator.ValidationErrors) {
		fieldErrs = append(fieldErrs, problem.FieldError{
			Field:   toSnake(e.Field()),
			Message: humanizeTag(e),
		})
	}
	return fieldErrs
}

func toSnake(s string) string {
	var b strings.Builder
	for i, r := range s {
		if r >= 'A' && r <= 'Z' && i > 0 {
			b.WriteByte('_')
		}
		b.WriteRune(r | 32)
	}
	return b.String()
}

func humanizeTag(e validator.FieldError) string {
	switch e.Tag() {
	case "required":
		return "This field is required."
	case "email":
		return "Must be a valid email address."
	case "min":
		return "Must be at least " + e.Param() + " characters (or value)."
	case "max":
		return "Must be at most " + e.Param() + " characters (or value)."
	case "gt":
		return "Must be greater than " + e.Param() + "."
	case "oneof":
		return "Must be one of: " + strings.ReplaceAll(e.Param(), " ", ", ") + "."
	case "len":
		return "Must be exactly " + e.Param() + " characters."
	case "uppercase":
		return "Must be uppercase (e.g. BRL, USD)."
	default:
		return "Failed validation: " + e.Tag() + "."
	}
}

package handler

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/guivalen/automarket-api/internal/domain"
	"github.com/guivalen/automarket-api/internal/middleware"
	"github.com/guivalen/automarket-api/internal/service"
	"github.com/guivalen/automarket-api/pkg/problem"
)

type AuthHandler struct {
	svc *service.AuthService
}

func NewAuthHandler(svc *service.AuthService) *AuthHandler {
	return &AuthHandler{svc: svc}
}

// Register godoc
// POST /api/v1/auth/register
func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	var in domain.RegisterInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		problem.BadRequest("Request body is not valid JSON.", r.URL.Path).Write(w)
		return
	}

	if fieldErrs := decodeAndValidate(r, &in); len(fieldErrs) > 0 {
		problem.Validation("One or more fields failed validation.", r.URL.Path, fieldErrs).Write(w)
		return
	}

	resp, err := h.svc.Register(r.Context(), in)
	if err != nil {
		if errors.Is(err, domain.ErrConflict) {
			problem.Conflict("An account with this email address already exists.", r.URL.Path).Write(w)
			return
		}
		problem.Internal(r.URL.Path).Write(w)
		return
	}

	JSON(w, http.StatusCreated, resp)
}

// Login godoc
// POST /api/v1/auth/login
func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var in domain.LoginInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		problem.BadRequest("Request body is not valid JSON.", r.URL.Path).Write(w)
		return
	}

	if fieldErrs := decodeAndValidate(r, &in); len(fieldErrs) > 0 {
		problem.Validation("One or more fields failed validation.", r.URL.Path, fieldErrs).Write(w)
		return
	}

	resp, err := h.svc.Login(r.Context(), in)
	if err != nil {
		if errors.Is(err, domain.ErrInvalidCreds) {
			problem.Unauthorized("Invalid email or password.", r.URL.Path).Write(w)
			return
		}
		problem.Internal(r.URL.Path).Write(w)
		return
	}

	JSON(w, http.StatusOK, resp)
}

// Me godoc
// GET /api/v1/auth/me
func (h *AuthHandler) Me(w http.ResponseWriter, r *http.Request) {
	claims := middleware.ClaimsFromContext(r.Context())
	if claims == nil {
		problem.Unauthorized("Authentication required.", r.URL.Path).Write(w)
		return
	}

	user, err := h.svc.Me(r.Context(), claims.UserID)
	if err != nil {
		problem.Internal(r.URL.Path).Write(w)
		return
	}

	JSON(w, http.StatusOK, user)
}

package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/guivalen/automarket-api/internal/domain"
	"github.com/guivalen/automarket-api/internal/middleware"
	"github.com/guivalen/automarket-api/internal/service"
	"github.com/guivalen/automarket-api/pkg/pagination"
	"github.com/guivalen/automarket-api/pkg/problem"
)

type ListingHandler struct {
	svc *service.ListingService
}

func NewListingHandler(svc *service.ListingService) *ListingHandler {
	return &ListingHandler{svc: svc}
}

// List godoc
// GET /api/v1/listings
func (h *ListingHandler) List(w http.ResponseWriter, r *http.Request) {
	p := pagination.ParseParams(r)
	f := parseFilter(r)

	listings, total, err := h.svc.List(r.Context(), p, f)
	if err != nil {
		problem.Internal(r.URL.Path).Write(w)
		return
	}

	if listings == nil {
		listings = []*domain.Listing{}
	}

	meta := pagination.NewMeta(p, total)
	pagination.SetLinkHeader(w, r, meta)

	JSON(w, http.StatusOK, pagination.Response[*domain.Listing]{
		Data: listings,
		Meta: meta,
	})
}

// Get godoc
// GET /api/v1/listings/{id}
func (h *ListingHandler) Get(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	listing, err := h.svc.GetByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, domain.ErrNotFound) {
			problem.NotFound("Listing", r.URL.Path).Write(w)
			return
		}
		problem.Internal(r.URL.Path).Write(w)
		return
	}

	JSON(w, http.StatusOK, listing)
}

// Create godoc
// POST /api/v1/listings
func (h *ListingHandler) Create(w http.ResponseWriter, r *http.Request) {
	claims := middleware.ClaimsFromContext(r.Context())

	var in domain.CreateListingInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		problem.BadRequest("Request body is not valid JSON.", r.URL.Path).Write(w)
		return
	}

	if fieldErrs := decodeAndValidate(r, &in); len(fieldErrs) > 0 {
		problem.Validation("One or more fields failed validation.", r.URL.Path, fieldErrs).Write(w)
		return
	}

	listing, err := h.svc.Create(r.Context(), claims.UserID, in)
	if err != nil {
		problem.Internal(r.URL.Path).Write(w)
		return
	}

	w.Header().Set("Location", "/api/v1/listings/"+listing.ID)
	JSON(w, http.StatusCreated, listing)
}

// Update godoc
// PATCH /api/v1/listings/{id}
func (h *ListingHandler) Update(w http.ResponseWriter, r *http.Request) {
	claims := middleware.ClaimsFromContext(r.Context())
	id := chi.URLParam(r, "id")

	var in domain.UpdateListingInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		problem.BadRequest("Request body is not valid JSON.", r.URL.Path).Write(w)
		return
	}

	if fieldErrs := decodeAndValidate(r, &in); len(fieldErrs) > 0 {
		problem.Validation("One or more fields failed validation.", r.URL.Path, fieldErrs).Write(w)
		return
	}

	listing, err := h.svc.Update(r.Context(), claims.UserID, id, in)
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrNotFound):
			problem.NotFound("Listing", r.URL.Path).Write(w)
		case errors.Is(err, domain.ErrForbidden):
			problem.Forbidden("You do not own this listing.", r.URL.Path).Write(w)
		default:
			problem.Internal(r.URL.Path).Write(w)
		}
		return
	}

	JSON(w, http.StatusOK, listing)
}

// Delete godoc
// DELETE /api/v1/listings/{id}
func (h *ListingHandler) Delete(w http.ResponseWriter, r *http.Request) {
	claims := middleware.ClaimsFromContext(r.Context())
	id := chi.URLParam(r, "id")

	err := h.svc.Delete(r.Context(), claims.UserID, id)
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrNotFound):
			problem.NotFound("Listing", r.URL.Path).Write(w)
		case errors.Is(err, domain.ErrForbidden):
			problem.Forbidden("You do not own this listing.", r.URL.Path).Write(w)
		default:
			problem.Internal(r.URL.Path).Write(w)
		}
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func parseFilter(r *http.Request) domain.ListingFilter {
	q := r.URL.Query()
	f := domain.ListingFilter{
		Make:      q.Get("make"),
		Model:     q.Get("model"),
		Condition: domain.Condition(q.Get("condition")),
		Location:  q.Get("location"),
	}
	if v, err := strconv.Atoi(q.Get("year_min")); err == nil {
		f.YearMin = v
	}
	if v, err := strconv.Atoi(q.Get("year_max")); err == nil {
		f.YearMax = v
	}
	if v, err := strconv.ParseFloat(q.Get("price_min"), 64); err == nil {
		f.PriceMin = v
	}
	if v, err := strconv.ParseFloat(q.Get("price_max"), 64); err == nil {
		f.PriceMax = v
	}
	return f
}

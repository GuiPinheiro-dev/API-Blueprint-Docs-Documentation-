package service

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/guivalen/automarket-api/internal/domain"
	"github.com/guivalen/automarket-api/internal/repository"
	"github.com/guivalen/automarket-api/pkg/pagination"
)

type ListingService struct {
	repo *repository.ListingRepository
}

func NewListingService(repo *repository.ListingRepository) *ListingService {
	return &ListingService{repo: repo}
}

func (s *ListingService) Create(ctx context.Context, userID string, in domain.CreateListingInput) (*domain.Listing, error) {
	now := time.Now().UTC()
	listing := &domain.Listing{
		ID:          uuid.NewString(),
		UserID:      userID,
		Title:       in.Title,
		Make:        in.Make,
		Model:       in.Model,
		Year:        in.Year,
		Mileage:     in.Mileage,
		Price:       in.Price,
		Currency:    in.Currency,
		Condition:   in.Condition,
		Description: in.Description,
		Location:    in.Location,
		Images:      []string{},
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	if err := s.repo.Create(ctx, listing); err != nil {
		return nil, err
	}
	return listing, nil
}

func (s *ListingService) GetByID(ctx context.Context, id string) (*domain.Listing, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *ListingService) List(ctx context.Context, p pagination.Params, f domain.ListingFilter) ([]*domain.Listing, int, error) {
	return s.repo.List(ctx, p, f)
}

func (s *ListingService) Update(ctx context.Context, userID, id string, in domain.UpdateListingInput) (*domain.Listing, error) {
	ownerID, err := s.repo.GetOwner(ctx, id)
	if err != nil {
		return nil, err
	}
	if ownerID != userID {
		return nil, domain.ErrForbidden
	}
	if err := s.repo.Update(ctx, id, in); err != nil {
		return nil, err
	}
	return s.repo.FindByID(ctx, id)
}

func (s *ListingService) Delete(ctx context.Context, userID, id string) error {
	ownerID, err := s.repo.GetOwner(ctx, id)
	if err != nil {
		return err
	}
	if ownerID != userID {
		return domain.ErrForbidden
	}
	return s.repo.Delete(ctx, id)
}

func (s *ListingService) IsForbidden(err error) bool {
	return errors.Is(err, domain.ErrForbidden)
}

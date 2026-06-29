package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"github.com/guivalen/automarket-api/internal/domain"
	"github.com/guivalen/automarket-api/pkg/pagination"
)

type ListingRepository struct {
	db *sql.DB
}

func NewListingRepository(db *sql.DB) *ListingRepository {
	return &ListingRepository{db: db}
}

func (r *ListingRepository) Create(ctx context.Context, l *domain.Listing) error {
	_, err := r.db.ExecContext(ctx,
		`INSERT INTO listings
		 (id, user_id, title, make, model, year, mileage_km, price, currency, condition, description, location, created_at, updated_at)
		 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
		l.ID, l.UserID, l.Title, l.Make, l.Model, l.Year, l.Mileage,
		l.Price, l.Currency, l.Condition, l.Description, l.Location, l.CreatedAt, l.UpdatedAt,
	)
	return err
}

func (r *ListingRepository) FindByID(ctx context.Context, id string) (*domain.Listing, error) {
	l := &domain.Listing{}
	err := r.db.QueryRowContext(ctx,
		`SELECT id, user_id, title, make, model, year, mileage_km, price, currency, condition, description, location, created_at, updated_at
		 FROM listings WHERE id = ?`, id,
	).Scan(&l.ID, &l.UserID, &l.Title, &l.Make, &l.Model, &l.Year, &l.Mileage,
		&l.Price, &l.Currency, &l.Condition, &l.Description, &l.Location, &l.CreatedAt, &l.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	l.Images, _ = r.getImages(ctx, l.ID)
	return l, nil
}

func (r *ListingRepository) List(ctx context.Context, p pagination.Params, f domain.ListingFilter) ([]*domain.Listing, int, error) {
	where, args := buildFilter(f)

	var total int
	err := r.db.QueryRowContext(ctx,
		fmt.Sprintf("SELECT COUNT(*) FROM listings %s", where), args...,
	).Scan(&total)
	if err != nil {
		return nil, 0, err
	}

	args = append(args, p.PerPage, p.Offset())
	rows, err := r.db.QueryContext(ctx,
		fmt.Sprintf(`SELECT id, user_id, title, make, model, year, mileage_km, price, currency, condition, description, location, created_at, updated_at
		 FROM listings %s ORDER BY created_at DESC LIMIT ? OFFSET ?`, where), args...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var listings []*domain.Listing
	for rows.Next() {
		l := &domain.Listing{}
		if err := rows.Scan(&l.ID, &l.UserID, &l.Title, &l.Make, &l.Model, &l.Year, &l.Mileage,
			&l.Price, &l.Currency, &l.Condition, &l.Description, &l.Location, &l.CreatedAt, &l.UpdatedAt); err != nil {
			return nil, 0, err
		}
		listings = append(listings, l)
	}
	return listings, total, rows.Err()
}

func (r *ListingRepository) Update(ctx context.Context, id string, in domain.UpdateListingInput) error {
	setClauses := []string{"updated_at = CURRENT_TIMESTAMP"}
	args := []any{}

	if in.Title != nil {
		setClauses = append(setClauses, "title = ?")
		args = append(args, *in.Title)
	}
	if in.Price != nil {
		setClauses = append(setClauses, "price = ?")
		args = append(args, *in.Price)
	}
	if in.Mileage != nil {
		setClauses = append(setClauses, "mileage_km = ?")
		args = append(args, *in.Mileage)
	}
	if in.Condition != nil {
		setClauses = append(setClauses, "condition = ?")
		args = append(args, *in.Condition)
	}
	if in.Description != nil {
		setClauses = append(setClauses, "description = ?")
		args = append(args, *in.Description)
	}
	if in.Location != nil {
		setClauses = append(setClauses, "location = ?")
		args = append(args, *in.Location)
	}

	args = append(args, id)
	q := fmt.Sprintf("UPDATE listings SET %s WHERE id = ?", strings.Join(setClauses, ", "))
	res, err := r.db.ExecContext(ctx, q, args...)
	if err != nil {
		return err
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *ListingRepository) Delete(ctx context.Context, id string) error {
	res, err := r.db.ExecContext(ctx, "DELETE FROM listings WHERE id = ?", id)
	if err != nil {
		return err
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *ListingRepository) GetOwner(ctx context.Context, listingID string) (string, error) {
	var ownerID string
	err := r.db.QueryRowContext(ctx, "SELECT user_id FROM listings WHERE id = ?", listingID).Scan(&ownerID)
	if errors.Is(err, sql.ErrNoRows) {
		return "", domain.ErrNotFound
	}
	return ownerID, err
}

func (r *ListingRepository) getImages(ctx context.Context, listingID string) ([]string, error) {
	rows, err := r.db.QueryContext(ctx,
		"SELECT url FROM listing_images WHERE listing_id = ? ORDER BY position", listingID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var urls []string
	for rows.Next() {
		var u string
		if err := rows.Scan(&u); err != nil {
			return nil, err
		}
		urls = append(urls, u)
	}
	return urls, rows.Err()
}

func buildFilter(f domain.ListingFilter) (string, []any) {
	var clauses []string
	var args []any

	if f.Make != "" {
		clauses = append(clauses, "LOWER(make) = LOWER(?)")
		args = append(args, f.Make)
	}
	if f.Model != "" {
		clauses = append(clauses, "LOWER(model) LIKE LOWER(?)")
		args = append(args, "%"+f.Model+"%")
	}
	if f.YearMin > 0 {
		clauses = append(clauses, "year >= ?")
		args = append(args, f.YearMin)
	}
	if f.YearMax > 0 {
		clauses = append(clauses, "year <= ?")
		args = append(args, f.YearMax)
	}
	if f.PriceMin > 0 {
		clauses = append(clauses, "price >= ?")
		args = append(args, f.PriceMin)
	}
	if f.PriceMax > 0 {
		clauses = append(clauses, "price <= ?")
		args = append(args, f.PriceMax)
	}
	if f.Condition != "" {
		clauses = append(clauses, "condition = ?")
		args = append(args, f.Condition)
	}
	if f.Location != "" {
		clauses = append(clauses, "LOWER(location) LIKE LOWER(?)")
		args = append(args, "%"+f.Location+"%")
	}

	if len(clauses) == 0 {
		return "", args
	}
	return "WHERE " + strings.Join(clauses, " AND "), args
}

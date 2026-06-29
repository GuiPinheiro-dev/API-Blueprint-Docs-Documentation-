package domain

import "time"

type Condition string

const (
	ConditionNew      Condition = "new"
	ConditionUsed     Condition = "used"
	ConditionCertified Condition = "certified"
)

type Listing struct {
	ID          string    `json:"id"`
	UserID      string    `json:"user_id"`
	Title       string    `json:"title"`
	Make        string    `json:"make"`
	Model       string    `json:"model"`
	Year        int       `json:"year"`
	Mileage     int       `json:"mileage_km"`
	Price       float64   `json:"price"`
	Currency    string    `json:"currency"`
	Condition   Condition `json:"condition"`
	Description string    `json:"description"`
	Location    string    `json:"location"`
	Images      []string  `json:"images"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type CreateListingInput struct {
	Title       string    `json:"title"       validate:"required,min=5,max=120"`
	Make        string    `json:"make"        validate:"required,min=2,max=50"`
	Model       string    `json:"model"       validate:"required,min=1,max=60"`
	Year        int       `json:"year"        validate:"required,min=1900,max=2100"`
	Mileage     int       `json:"mileage_km"  validate:"min=0"`
	Price       float64   `json:"price"       validate:"required,gt=0"`
	Currency    string    `json:"currency"    validate:"required,len=3,uppercase"`
	Condition   Condition `json:"condition"   validate:"required,oneof=new used certified"`
	Description string    `json:"description" validate:"max=2000"`
	Location    string    `json:"location"    validate:"required,min=2,max=100"`
}

type UpdateListingInput struct {
	Title       *string    `json:"title"       validate:"omitempty,min=5,max=120"`
	Price       *float64   `json:"price"       validate:"omitempty,gt=0"`
	Mileage     *int       `json:"mileage_km"  validate:"omitempty,min=0"`
	Condition   *Condition `json:"condition"   validate:"omitempty,oneof=new used certified"`
	Description *string    `json:"description" validate:"omitempty,max=2000"`
	Location    *string    `json:"location"    validate:"omitempty,min=2,max=100"`
}

type ListingFilter struct {
	Make      string
	Model     string
	YearMin   int
	YearMax   int
	PriceMin  float64
	PriceMax  float64
	Condition Condition
	Location  string
}

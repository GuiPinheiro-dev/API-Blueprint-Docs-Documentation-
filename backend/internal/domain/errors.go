package domain

import "errors"

var (
	ErrNotFound       = errors.New("resource not found")
	ErrUnauthorized   = errors.New("unauthorized")
	ErrForbidden      = errors.New("forbidden: you do not own this resource")
	ErrConflict       = errors.New("resource already exists")
	ErrInvalidCreds   = errors.New("invalid email or password")
)

// Package pagination provides helpers for offset-based pagination with Link headers.
package pagination

import (
	"fmt"
	"math"
	"net/http"
	"net/url"
	"strconv"
)

const (
	DefaultPage    = 1
	DefaultPerPage = 20
	MaxPerPage     = 100
)

type Params struct {
	Page    int
	PerPage int
}

type Meta struct {
	Page       int `json:"page"`
	PerPage    int `json:"per_page"`
	TotalItems int `json:"total_items"`
	TotalPages int `json:"total_pages"`
}

type Response[T any] struct {
	Data []T  `json:"data"`
	Meta Meta `json:"meta"`
}

func ParseParams(r *http.Request) Params {
	q := r.URL.Query()
	page, _ := strconv.Atoi(q.Get("page"))
	perPage, _ := strconv.Atoi(q.Get("per_page"))

	if page < 1 {
		page = DefaultPage
	}
	if perPage < 1 {
		perPage = DefaultPerPage
	}
	if perPage > MaxPerPage {
		perPage = MaxPerPage
	}

	return Params{Page: page, PerPage: perPage}
}

func (p Params) Offset() int {
	return (p.Page - 1) * p.PerPage
}

func NewMeta(p Params, total int) Meta {
	totalPages := int(math.Ceil(float64(total) / float64(p.PerPage)))
	if totalPages < 1 {
		totalPages = 1
	}
	return Meta{
		Page:       p.Page,
		PerPage:    p.PerPage,
		TotalItems: total,
		TotalPages: totalPages,
	}
}

// SetLinkHeader writes RFC 5988 Link headers (first, prev, next, last).
func SetLinkHeader(w http.ResponseWriter, r *http.Request, meta Meta) {
	base := &url.URL{Scheme: "http", Host: r.Host, Path: r.URL.Path}
	q := r.URL.Query()

	build := func(page int) string {
		q.Set("page", strconv.Itoa(page))
		q.Set("per_page", strconv.Itoa(meta.PerPage))
		base.RawQuery = q.Encode()
		return fmt.Sprintf(`<%s>; rel="%s"`, base.String(), "")
	}

	links := []string{
		fmt.Sprintf(`<%s>; rel="first"`, linkURL(base, q, 1, meta.PerPage)),
		fmt.Sprintf(`<%s>; rel="last"`, linkURL(base, q, meta.TotalPages, meta.PerPage)),
	}
	if meta.Page > 1 {
		links = append(links, fmt.Sprintf(`<%s>; rel="prev"`, linkURL(base, q, meta.Page-1, meta.PerPage)))
	}
	if meta.Page < meta.TotalPages {
		links = append(links, fmt.Sprintf(`<%s>; rel="next"`, linkURL(base, q, meta.Page+1, meta.PerPage)))
	}
	_ = build // suppress unused warning

	header := ""
	for i, l := range links {
		if i > 0 {
			header += ", "
		}
		header += l
	}
	w.Header().Set("Link", header)
}

func linkURL(base *url.URL, q url.Values, page, perPage int) string {
	q = cloneValues(q)
	q.Set("page", strconv.Itoa(page))
	q.Set("per_page", strconv.Itoa(perPage))
	u := *base
	u.RawQuery = q.Encode()
	return u.String()
}

func cloneValues(v url.Values) url.Values {
	out := make(url.Values, len(v))
	for k, vals := range v {
		out[k] = append([]string(nil), vals...)
	}
	return out
}

# AutoMarket API

> A **design-first** REST API for vehicle listings — built to show that good API design is an engineering discipline, not an afterthought.

## What this demonstrates

| Practice | Implementation |
|---|---|
| **Design First** | `openapi/openapi.yaml` written before a single handler. Spec is the contract. |
| **RFC 7807 Problem Details** | Every error returns `application/problem+json` with `type`, `title`, `status`, `detail`, `instance`, and field-level `errors[]` for 422s. |
| **Structured pagination** | Offset-based with `meta` object + RFC 5988 `Link` headers (`first`, `prev`, `next`, `last`). |
| **Type-safe filtering** | `make`, `model`, `year_min/max`, `price_min/max`, `condition`, `location` — validated at parse time, not at query time. |
| **Ownership enforcement** | JWT claims extracted at middleware layer; resource ownership checked at the service layer — not mixed into handlers. |
| **Clean architecture** | Handler → Service → Repository. Domain errors (`ErrNotFound`, `ErrForbidden`) mapped to HTTP Problem Details at the handler boundary. |

## Stack

```
Backend   Go 1.23 · chi v5 · modernc/sqlite (WAL) · golang-jwt/jwt v5 · bcrypt · go-playground/validator
Frontend  React 18 · Vite 5 · Tailwind CSS · TypeScript · React Router v6
Spec      OpenAPI 3.1 (hand-written, design-first)
```

## Project structure

```
automarket-api/
├── backend/
│   ├── cmd/api/main.go           # Entry point — wires everything together
│   ├── openapi/openapi.yaml      # ← Start here. The contract.
│   ├── internal/
│   │   ├── config/               # Env-based configuration
│   │   ├── domain/               # Entities, input types, sentinel errors
│   │   ├── handler/              # HTTP handlers (thin — no business logic)
│   │   ├── middleware/           # JWT auth, structured logger
│   │   ├── repository/           # SQLite queries + schema migration
│   │   └── service/              # Business logic + ownership enforcement
│   └── pkg/
│       ├── problem/              # RFC 7807 Problem Details
│       └── pagination/           # Params parsing, meta, Link headers
└── frontend/
    └── src/
        ├── pages/Home.tsx        # Design decisions overview
        ├── pages/Reference.tsx   # Interactive API endpoint browser
        ├── pages/Playground.tsx  # Live request/response sandbox
        └── pages/Errors.tsx      # RFC 7807 error catalogue
```

## Running locally

### Prerequisites

- [Go 1.23+](https://go.dev/dl/)
- [Bun](https://bun.sh) (or Node 18+)

### Backend

```bash
cd backend
go run ./cmd/api
# → AutoMarket API v1 listening on :8080 (env=development)
```

Environment variables (all optional):

| Variable | Default | Description |
|---|---|---|
| `PORT` | `8080` | HTTP listen port |
| `DSN` | `file:automarket.db?...` | SQLite connection string |
| `JWT_SECRET` | `change-me-in-production-please` | HMAC-SHA256 signing key |
| `JWT_EXP_HOURS` | `24` | Token lifetime in hours |
| `ENV` | `development` | Logged at startup |

### Frontend

```bash
cd frontend
bun install
bun run dev
# → http://localhost:5173
```

## API at a glance

```
GET    /health                   → Service health + dependency checks

POST   /api/v1/auth/register     → Create account, returns JWT
POST   /api/v1/auth/login        → Authenticate, returns JWT
GET    /api/v1/auth/me           → Current user profile [auth]

GET    /api/v1/listings          → Paginated list (filters: make, model, year, price, condition, location)
GET    /api/v1/listings/{id}     → Single listing
POST   /api/v1/listings          → Create listing [auth]
PATCH  /api/v1/listings/{id}     → Partial update — owner only [auth]
DELETE /api/v1/listings/{id}     → Delete — owner only [auth]
```

### Example — create a listing

```bash
# 1. Get a token
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"João","email":"joao@example.com","password":"S3cur3P@ss!"}' \
  | jq -r '.access_token')

# 2. Create
curl -X POST http://localhost:8080/api/v1/listings \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title":       "Toyota Corolla 2022 - Excelente Estado",
    "make":        "Toyota",
    "model":       "Corolla",
    "year":        2022,
    "mileage_km":  28000,
    "price":       115000,
    "currency":    "BRL",
    "condition":   "used",
    "description": "Único dono, revisões em dia.",
    "location":    "São Paulo, SP"
  }'
```

### Example — RFC 7807 validation error response

```http
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/problem+json

{
  "type":     "https://automarket.api/problems/validation-error",
  "title":    "Validation Error",
  "status":   422,
  "detail":   "One or more fields failed validation.",
  "instance": "/api/v1/listings",
  "errors": [
    { "field": "price",    "message": "Must be greater than 0.",       "value": -500 },
    { "field": "currency", "message": "Must be exactly 3 characters.", "value": "br" }
  ]
}
```

### Example — paginated response with Link headers

```http
GET /api/v1/listings?make=Toyota&condition=used&page=2&per_page=10

Link: <.../listings?page=1&per_page=10>; rel="first",
      <.../listings?page=1&per_page=10>; rel="prev",
      <.../listings?page=3&per_page=10>; rel="next",
      <.../listings?page=8&per_page=10>; rel="last"

{
  "data": [ ... ],
  "meta": { "page": 2, "per_page": 10, "total_items": 73, "total_pages": 8 }
}
```

## Design decisions

**Why Go + chi?** Standard library `net/http` is the foundation — chi adds only the router. No framework magic, no hidden middleware. Every component is explicit and replaceable.

**Why SQLite?** Zero infra overhead for a portfolio project. WAL mode + `PRAGMA foreign_keys = ON` gives production-grade safety. Swap the DSN for Postgres with one driver change.

**Why hand-written OpenAPI?** Tools that generate specs from code produce specs that reflect the code, not the intended contract. Writing the spec first forces you to think about the API consumer before the implementation.

**Why no ORM?** Raw SQL is explicit. The query is exactly what runs. No N+1 surprises, no magic field mapping.

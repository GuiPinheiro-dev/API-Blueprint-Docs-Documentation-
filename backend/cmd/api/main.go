package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/go-chi/chi/v5"
	chimiddleware "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/guivalen/automarket-api/internal/config"
	"github.com/guivalen/automarket-api/internal/handler"
	"github.com/guivalen/automarket-api/internal/middleware"
	"github.com/guivalen/automarket-api/internal/repository"
	"github.com/guivalen/automarket-api/internal/service"
)

func main() {
	cfg := config.Load()

	db, err := repository.Open(cfg.DSN)
	if err != nil {
		log.Fatalf("open db: %v", err)
	}
	defer db.Close()

	if err := repository.Migrate(db); err != nil {
		log.Fatalf("migrate: %v", err)
	}

	// Repositories
	userRepo := repository.NewUserRepository(db)
	listingRepo := repository.NewListingRepository(db)

	// Services
	authSvc := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.JWTExpHours)
	listingSvc := service.NewListingService(listingRepo)

	// Handlers
	authH := handler.NewAuthHandler(authSvc)
	listingH := handler.NewListingHandler(listingSvc)

	// Router
	r := chi.NewRouter()

	r.Use(chimiddleware.RealIP)
	r.Use(chimiddleware.RequestID)
	r.Use(middleware.Logger)
	r.Use(chimiddleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5207", "http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-Request-Id"},
		AllowCredentials: false,
		MaxAge:           300,
	}))

	// Health
	r.Get("/health", handler.HealthHandler(db))

	// API v1
	r.Route("/api/v1", func(r chi.Router) {
		// Auth — public
		r.Route("/auth", func(r chi.Router) {
			r.Post("/register", authH.Register)
			r.Post("/login", authH.Login)
			r.With(middleware.NewJWTMiddleware(cfg.JWTSecret)).Get("/me", authH.Me)
		})

		// Listings — GET public, write protected
		r.Route("/listings", func(r chi.Router) {
			r.Get("/", listingH.List)
			r.Get("/{id}", listingH.Get)

			r.Group(func(r chi.Router) {
				r.Use(middleware.NewJWTMiddleware(cfg.JWTSecret))
				r.Post("/", listingH.Create)
				r.Patch("/{id}", listingH.Update)
				r.Delete("/{id}", listingH.Delete)
			})
		})
	})

	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("AutoMarket API v1 listening on %s (env=%s)", addr, cfg.Env)
	if err := http.ListenAndServe(addr, r); err != nil {
		log.Fatalf("server: %v", err)
	}
}

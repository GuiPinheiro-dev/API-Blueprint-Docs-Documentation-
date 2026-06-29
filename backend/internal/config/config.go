package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port        string
	DSN         string
	JWTSecret   string
	JWTExpHours int
	Env         string
}

func Load() Config {
	return Config{
		Port:        getEnv("PORT", "8080"),
		DSN:         getEnv("DSN", "file:automarket.db?cache=shared&mode=rwc"),
		JWTSecret:   getEnv("JWT_SECRET", "change-me-in-production-please"),
		JWTExpHours: getEnvInt("JWT_EXP_HOURS", 24),
		Env:         getEnv("ENV", "development"),
	}
}

func getEnv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok {
		return v
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	if v, ok := os.LookupEnv(key); ok {
		if i, err := strconv.Atoi(v); err == nil {
			return i
		}
	}
	return fallback
}

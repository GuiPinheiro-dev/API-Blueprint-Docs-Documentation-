.PHONY: run build tidy lint

run:
	go run ./cmd/api

build:
	go build -o bin/automarket-api ./cmd/api

tidy:
	go mod tidy

lint:
	go vet ./...

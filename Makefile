SHELL := /bin/sh
COMPOSE := docker compose -f infrastructure/compose.yaml

.PHONY: setup up down logs test lint format migrate seed render-example web-dev test-web build-web

setup:
	@test -f .env || cp .env.example .env
	$(COMPOSE) pull

up:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f --tail=200

test:
	npm run test

web-dev:
	npm run dev

test-web:
	npm run test

build-web:
	npm run build

lint:
	npm run lint

format:
	@echo "Step 1 has no formatter targets yet."

migrate:
	@echo "Laravel API is initialized in Step 2."

seed:
	@echo "Laravel API seeders are initialized in Step 2."

render-example:
	npm run render:example

test-render-worker:
	npm run typecheck
	npm run lint
	npm run test
	npm run test:integration

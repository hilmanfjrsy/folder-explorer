.PHONY: init dev dev-frontend dev-backend install

init:
	@echo "Installing dependencies..."
	@bun install --cwd frontend
	@bun install --cwd backend
	@echo "Starting PostgreSQL database..."
	@cd backend && docker-compose up -d
	@echo "Waiting for database to be ready..."
	@sleep 3
	@echo "Pushing schema to database..."
	@bun run --cwd backend db:push
	@echo "Seeding database..."
	@bun run --cwd backend db:seed
	@echo "Initialization complete!"

dev:
	@echo "Starting development servers..."
	@bun run --cwd backend dev & \
	bun run --cwd frontend dev & \
	wait

dev-frontend:
	@echo "Starting frontend..."
	@bun run --cwd frontend dev

dev-backend:
	@echo "Starting backend..."
	@bun run --cwd backend dev

install:
	@echo "Installing dependencies..."
	@bun install --cwd frontend
	@bun install --cwd backend
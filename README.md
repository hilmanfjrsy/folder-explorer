# Folder Explorer

A modern file management application built with Vue 3, Elysia, Drizzle ORM, PostgreSQL, and Bun.

## Project Structure

This is a monorepo containing:

- **frontend/**: Vue 3 application with TanStack Query for API calls
- **backend/**: Elysia API server with Drizzle ORM and PostgreSQL

## Getting Started

### Prerequisites

- Bun (latest)
- Docker and Docker Compose

### Quick Start (For New Comers)

Run the initialization command to set up everything:

```bash
make init
```

This will:
- Install all dependencies (frontend and backend)
- Start PostgreSQL database
- Push database schema
- Seed the database with initial data

### Available Commands

**Initialize project:**
```bash
make init
```

**Install dependencies:**
```bash
make install
```

**Development:**
```bash
# Run both frontend and backend
make dev

# Run only frontend
make dev-frontend

# Run only backend
make dev-backend
```

## Tech Stack

### Frontend
- Vue 3
- TanStack Query (Vue Query)
- Tailwind CSS
- shadcn-vue components
- Vite

### Backend
- Elysia
- Drizzle ORM
- PostgreSQL
- Bun
- TypeScript

## API Endpoints

### Folders
- `GET /api/folders` - Get all folders as tree
- `GET /api/folders/root` - Get root folders
- `GET /api/folders/:id` - Get folder by ID
- `GET /api/folders/:id/children` - Get child folders
- `GET /api/folders/:id/files` - Get files in a folder
- `POST /api/folders` - Create folder
- `PUT /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder

### Files
- `GET /api/files` - Get all files
- `GET /api/files/:id` - Get file by ID
- `GET /api/files/folder/:folderId` - Get files by folder
- `POST /api/files` - Create file
- `PUT /api/files/:id` - Update file
- `DELETE /api/files/:id` - Delete file

## License

MIT


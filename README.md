# Library Manager - Full Setup Guide

This is a full-stack library management system built with Node.js/Express backend, React/Vite frontend, and PostgreSQL database.

## Project Structure

```
Library-Manager/
├── artifacts/
│   ├── api-server/          # Backend API (Node.js/Express)
│   ├── library-app/         # Frontend (React/Vite)
│   └── mockup-sandbox/      # UI Component preview
├── lib/
│   ├── db/                  # Database schema & migrations (Drizzle ORM)
│   ├── api-spec/            # OpenAPI specification
│   ├── api-client-react/    # React API client
│   └── api-zod/             # Zod validation schemas
└── scripts/                 # Utility scripts
```

---

## Prerequisites

Before getting started, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **pnpm** (v8 or higher) - Install globally: `npm install -g pnpm`
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **Git** - [Download](https://git-scm.com/)

---

## Step 1: Install Packages

This is a **monorepo** project using **pnpm workspaces**. All packages are managed together.

### Install all dependencies:

```bash
# Navigate to project root
cd Library-Manager

# Install all packages for all workspaces
pnpm install
```

This command will:

- Install dependencies for the root workspace
- Install dependencies for `artifacts/api-server`
- Install dependencies for `artifacts/library-app`
- Install dependencies for `lib/db`
- Install dependencies for `lib/api-spec`
- Install dependencies for `lib/api-client-react`
- Install dependencies for `lib/api-zod`
- Install dependencies for `scripts`

---

## Step 2: Environment Setup

### 2.1 Create `.env.local` file for Backend (API Server)

Create a file at `artifacts/api-server/.env.local`:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/library_manager

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration (for authentication)
JWT_SECRET=your-super-secret-jwt-key-here-change-this-in-production

# CORS Configuration
CORS_ORIGIN=http://localhost:5173

# Logger Configuration
LOG_LEVEL=debug
```

**Environment Variables Explanation:**

| Variable       | Description                           | Example                                                 |
| -------------- | ------------------------------------- | ------------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string          | `postgresql://user:pass@localhost:5432/library_manager` |
| `PORT`         | Backend server port                   | `5000`                                                  |
| `NODE_ENV`     | Environment mode                      | `development` or `production`                           |
| `JWT_SECRET`   | Secret key for signing JWT tokens     | Any long random string                                  |
| `CORS_ORIGIN`  | Frontend URL allowed to make requests | `http://localhost:5173`                                 |
| `LOG_LEVEL`    | Logging verbosity                     | `debug`, `info`, `warn`, `error`                        |

### 2.2 Create `.env.local` file for Frontend (React App)

Create a file at `artifacts/library-app/.env.local`:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:5000/api

# App Configuration
VITE_APP_NAME=Library Manager
VITE_APP_VERSION=1.0.0
```

**Environment Variables Explanation:**

| Variable            | Description              | Example                     |
| ------------------- | ------------------------ | --------------------------- |
| `VITE_API_BASE_URL` | Backend API base URL     | `http://localhost:5000/api` |
| `VITE_APP_NAME`     | Application display name | `Library Manager`           |
| `VITE_APP_VERSION`  | Application version      | `1.0.0`                     |

### 2.3 Database Setup

Before running the backend, create the PostgreSQL database:

```bash
# Using PostgreSQL CLI
psql -U postgres

# Inside PostgreSQL prompt:
CREATE DATABASE library_manager;
\q
```

Or use your PostgreSQL GUI tool (pgAdmin, DBeaver, etc.) to create a database named `library_manager`.

---

## Step 3: Run Database Migrations

This sets up all necessary tables in your database.

```bash
# From project root
cd lib/db

# Run migrations
pnpm run migrate
```

Or from the project root:

```bash
pnpm --filter db run migrate
```

---

## Step 4: Run Backend Server

### Start the API Server (development mode)

```bash
# From project root
cd artifacts/api-server

# Start the server with auto-reload
pnpm run dev
```

Or from the project root:

```bash
pnpm --filter api-server run dev
```

**Expected Output:**

```
Server is running on port 5000
Database connected successfully
```

The backend will be available at: `http://localhost:5000`

---

## Step 5: Run Frontend Application

### Start the React App (in a new terminal)

```bash
# From project root
cd artifacts/library-app

# Start development server
pnpm run dev
```

Or from the project root:

```bash
pnpm --filter library-app run dev
```

**Expected Output:**

```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

The frontend will be available at: `http://localhost:5173`

---

## Running Everything at Once

### Option 1: Multiple Terminal Windows (Recommended for Development)

1. **Terminal 1 - Backend:**

   ```bash
   pnpm --filter api-server run dev
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   pnpm --filter library-app run dev
   ```

### Option 2: Parallel with pnpm (Experimental)

```bash
pnpm --recursive run dev
```

---

## Available Commands

### Root Level Commands

```bash
# Install dependencies for all workspaces
pnpm install

# Build all packages
pnpm run build

# Run all dev servers
pnpm --recursive run dev

# Run tests in all packages
pnpm --recursive run test
```

### Backend Commands (api-server)

```bash
# Development with hot-reload
pnpm --filter api-server run dev

# Build for production
pnpm --filter api-server run build

# Start production build
pnpm --filter api-server run start

# Run tests
pnpm --filter api-server run test
```

### Frontend Commands (library-app)

```bash
# Development with hot-reload
pnpm --filter library-app run dev

# Build for production
pnpm --filter library-app run build

# Preview production build
pnpm --filter library-app run preview

# Run tests
pnpm --filter library-app run test
```

### Database Commands (db)

```bash
# Run migrations
pnpm --filter db run migrate

# Generate schema types
pnpm --filter db run generate
```

---

## API Documentation

Once the backend is running, you can access:

- **API Docs (Swagger/OpenAPI):** `http://localhost:5000/api-docs`
- **API Base:** `http://localhost:5000/api`

Key endpoints:

- `GET /api/health` - Health check
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/books` - Get all books
- `GET /api/users` - Get all users

---

## Troubleshooting

### Port Already in Use

If port 5000 or 5173 is already in use:

```bash
# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Kill process on port 5000 (Mac/Linux)
lsof -ti:5000 | xargs kill -9
```

### Database Connection Error

1. Verify PostgreSQL is running
2. Check `DATABASE_URL` in `.env.local` is correct
3. Ensure database `library_manager` exists
4. Verify username/password are correct

### pnpm not found

```bash
# Install pnpm globally
npm install -g pnpm

# Verify installation
pnpm --version
```

### Dependencies not installing

```bash
# Clear cache and reinstall
pnpm store prune
pnpm install
```

---

## Development Workflow

1. **Start Backend:**

   ```bash
   pnpm --filter api-server run dev
   ```

2. **Start Frontend (new terminal):**

   ```bash
   pnpm --filter library-app run dev
   ```

3. **Make Changes:**
   - Both frontend and backend support hot-reload
   - Changes are automatically reflected in the browser

4. **Test Your Changes:**
   - Open `http://localhost:5173` in your browser
   - Make API calls to `http://localhost:5000/api`

---

## Building for Production

### Build Backend

```bash
pnpm --filter api-server run build
```

### Build Frontend

```bash
pnpm --filter library-app run build
```

Both create optimized production builds.

---

## Additional Resources

- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [pnpm Documentation](https://pnpm.io/)

---

## Support

For issues or questions, please refer to the project documentation or create an issue in the repository.

---

**Last Updated:** April 2026

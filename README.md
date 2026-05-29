# Admin Dashboard — Frontend

A React 19 single-page application for project and team management. Features a Kanban board, sprint backlog, dashboard analytics, and multi-tenant authentication.

## Tech stack

- **React 19** with React Router 7
- **Redux Toolkit** for auth state management
- **Tailwind CSS 4** (Vite plugin)
- **Recharts** for analytics charts
- **@hello-pangea/dnd** for drag-and-drop
- **Vite 8** as the build tool

## Prerequisites

- Node.js 18 or later
- npm 9 or later

## Setup

This project uses **npm workspaces**. The `npm install` step must be run from the **repository root** (not this directory) so that the local `@myorg/sdk` workspace package is correctly linked.

```bash
# 1. From the repository root — installs all workspace dependencies
npm install

# 2. (Optional) Configure the backend URL
#    The default is http://localhost:3000 — skip this if your backend runs there
#    Create frontend/.env and set VITE_API_URL=http://your-backend-url

# 3. Start the backend (see backend/README.md)

# 4. Start the frontend dev server
cd frontend
npm run dev
```

The dev server starts at `http://localhost:5173` by default.

## Environment variables

Create a `frontend/.env` file to override defaults:

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | Base URL of the backend API (used by the SDK) |

## Available scripts

Run these from the `frontend/` directory:

| Script | Description |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Compile and bundle for production (`dist/`) |
| `npm run preview` | Locally preview the production build |
| `npm run lint` | Run ESLint |

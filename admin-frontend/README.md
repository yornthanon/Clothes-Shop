# VANNA Console

Operations console for VANNA merchandising and order management. Staff sign in with an administrator account and manage the catalog that the shop reads from the commerce API.

Part of the [VANNA](../README.md) platform.

## Capabilities

- Administrator sign-in
- Product list, create, and edit
- Category management
- Order review

## Requirements

- Node.js 20 or later
- VANNA API running at `http://localhost:8080` (see the [platform README](../README.md))

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

### Development account

Seeded on first API start. Local development only.

| Field | Value |
| --- | --- |
| Email | `admin@vanna.com` |
| Password | `Admin123!` |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on port 3001 |
| `npm run build` | Production build |
| `npm start` | Serve the production build on port 3001 |
| `npm run lint` | Lint the project |

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | Base URL of the commerce API |

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS.

# VANNA

Sportswear commerce platform for shoes, clothing, and accessories. VANNA is a full-stack storefront with a customer shop, an operations console, and a REST API backed by PostgreSQL.

[![Shop](https://img.shields.io/badge/shop-Next.js%2015-111111?style=flat-square&logo=nextdotjs&logoColor=white)](user-frontend)
[![Admin](https://img.shields.io/badge/admin-Next.js%2015-111111?style=flat-square&logo=nextdotjs&logoColor=white)](admin-frontend)
[![API](https://img.shields.io/badge/API-Spring%20Boot%204-6DB33F?style=flat-square&logo=springboot&logoColor=white)](backend)
[![Database](https://img.shields.io/badge/database-PostgreSQL%2016-4169E1?style=flat-square&logo=postgresql&logoColor=white)](docker-compose.yml)

## Overview

| Surface | Path | Port | Role |
| --- | --- | --- | --- |
| Customer shop | [`user-frontend`](user-frontend) | 3000 | Catalog, product pages, cart, checkout, account |
| Operations console | [`admin-frontend`](admin-frontend) | 3001 | Products, categories, and orders |
| Commerce API | [`backend`](backend) | 8080 | Authentication, catalog, cart, orders |
| Database | [`docker-compose.yml`](docker-compose.yml) | 5433 | PostgreSQL 16 |

## Architecture

```text
Browser
  ├── Shop (Next.js :3000) ──┐
  └── Admin (Next.js :3001) ─┴── REST API (Spring Boot :8080)
                                      │
                                      └── PostgreSQL (:5433)
```

## Stack

- **Shop and admin** — Next.js 15 App Router, React 19, TypeScript, Tailwind CSS
- **API** — Java 21, Spring Boot 4, Spring Security, JWT, Spring Data JPA
- **Data** — PostgreSQL 16 (Docker)

## Prerequisites

- Node.js 20 or later
- JDK 21 or later
- Docker Desktop

## Local setup

Start the database:

```bash
docker compose up -d
```

| Setting | Value |
| --- | --- |
| Database | `vanna` |
| User | `vanna` |
| Password | `vanna` |
| JDBC | `jdbc:postgresql://localhost:5433/vanna` |

Start the API:

```bash
cd backend
./mvnw spring-boot:run
```

On Windows:

```bat
cd backend
mvnw.cmd spring-boot:run
```

Start the shop:

```bash
cd user-frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Start the console:

```bash
cd admin-frontend
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

The frontends call `NEXT_PUBLIC_API_URL`. When it is unset, they use `http://localhost:8080`.

### Development account

The API seeds an administrator on first start. These credentials are for local development only.

| Field | Value |
| --- | --- |
| Email | `admin@vanna.com` |
| Password | `Admin123!` |

## API

| Area | Endpoints | Access |
| --- | --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| Catalog | `GET /api/categories`, `GET /api/products`, `GET /api/products/{idOrSlug}` | Public |
| Cart | `GET`, `POST`, `PATCH`, `DELETE /api/cart` | JWT |
| Orders | `POST /api/orders`, `GET /api/orders/me` | JWT |
| Admin | `/api/admin/products`, `/api/admin/categories`, `/api/admin/orders` | JWT + `ROLE_ADMIN` |

## Repository

```text
vanna/
├── user-frontend/     Customer shop
├── admin-frontend/    Operations console
├── backend/           Commerce API
├── scripts/           Asset utilities
└── docker-compose.yml PostgreSQL
```

## Production deploy

| App | Host |
| --- | --- |
| Shop | [vanna-cambodia.vercel.app](https://vanna-cambodia.vercel.app/) |
| Admin | [vanna-cambodiaadmin.vercel.app](https://vanna-cambodiaadmin.vercel.app/login) |
| API | Railway (Docker) — see [`backend/README.md`](backend/README.md) |
| Database | Neon PostgreSQL |

On Railway, set the root directory to `backend` and use the Dockerfile. Point both Vercel projects at the Railway API URL with `NEXT_PUBLIC_API_URL`.

## Notes

Checkout records a paid order for demonstration. A payment provider is not connected. Change the JWT secret and database credentials before any shared or production deployment. Never commit Neon or Railway secrets to Git.

## License

Proprietary. © VANNA. All rights reserved.

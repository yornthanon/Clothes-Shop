# Clothes Shop

Full-stack clothing e-commerce storefront and admin operations dashboard built with **React 16 (JavaScript)**, **Tailwind CSS**, **Express**, and a deployment-ready **Spring Boot (Java 21)** feature-based backend.

## Accounts & Authentication
- **Customers (Google OAuth 2.0 & Email)**: Sign in with Google OAuth 2.0 (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`) or register an account at `/register` and sign in at `/login`.
- **Admin Dashboard (`/admin`)**: Default admin username `admin` and password `admin123` (override via `ADMIN_USERNAME` / `ADMIN_PASSWORD`). Additional staff admin accounts can be created under Staff & Admins.

## Quick Start (Frontend + API Server)
```bash
npm install
npm run dev
```

## Spring Boot Java 21 Backend
See `/backend/README.md` and `/docker-compose.yml`. Set `SPRING_BOOT_URL=http://localhost:8080` to proxy `/api/*` directly to the Spring Boot server.

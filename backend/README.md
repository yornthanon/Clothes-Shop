# Clothes Shop Backend (Spring Boot 4 / Java 21)

Feature-based Spring Boot API for **Clothes Shop** using Java 21, PostgreSQL, and JWT authentication.

## Package Structure
- `com.clothesshop.common` — Security, data initialization, dotenv loading, health endpoint, global exception handler
- `com.clothesshop.features.auth` — JWT auth, user entity, registration & login
- `com.clothesshop.features.catalog` — Clothing categories, products, and size/color variants
- `com.clothesshop.features.cart` — Shopping bag items & stock validation
- `com.clothesshop.features.order` — Checkout & order lifecycle
- `com.clothesshop.features.admin` — Admin product, order, customer, inventory, return, promotion & analytics endpoints

## Run Locally
```bash
docker compose up -d
./mvnw spring-boot:run
```

## Build Docker Image
```bash
docker build -t clothes-shop-backend ./backend
```

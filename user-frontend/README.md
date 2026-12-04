# VANNA Shop

Customer storefront for the VANNA sportswear catalog. The shop covers browsing, product detail, cart, checkout, and account pages, and talks to the VANNA commerce API.

Part of the [VANNA](../README.md) platform.

## Capabilities

- Homepage with campaign video, category navigation, and product rails
- Listing pages for women, men, kids, sale, lifestyle, and sport
- Filters for category, style, size, color, price, sport, and fit
- Product pages with gallery, variants, and related products
- Search, wishlist, cart, checkout, and order history
- Responsive layout for desktop and mobile

## Requirements

- Node.js 20 or later
- VANNA API running at `http://localhost:8080` (see the [platform README](../README.md))

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Lint the project |

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | Base URL of the commerce API |

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS.

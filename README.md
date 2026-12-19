# KOVA — Full-Stack E-Commerce Platform

A modern, responsive, commercial-grade e-commerce application built with **React + TypeScript + Tailwind CSS**, **Node.js + Express**, and **MongoDB + Mongoose**. Designed as a complete full-stack educational project with real database persistence, JWT authentication, role-based access control, server-verified order pricing, simulated checkout, an admin dashboard, and automated unit + API integration tests.

> **Educational Disclaimer:** Checkout uses **simulated payment options only** (mock card, mock instant pay/UPI, cash on delivery). No real payment credentials or banking accounts are ever collected or processed.

---

## Features

### Storefront & Shopping Experience
- Editorial homepage with hero showcase, category cards, value propositions, and featured catalog
- Full product catalog with live debounced search (name, description, SKU), category filtering, sorting (popular, price low→high, price high→low, rating, newest), and in-stock filter
- Individual product detail pages with SKU, star rating, discount badges, stock status indicators, quantity bounds, technical specifications, and related products
- Slide-over cart drawer and dedicated full cart page persisted in `localStorage` with live free-shipping progress bar, item subtotals, tax, and order total calculations
- Fully responsive layout across mobile, tablet, and desktop breakpoints

### Authentication & User Accounts
- Registration with duplicate email prevention and password hashing via `bcryptjs`
- Login/logout backed by signed JWT bearer tokens
- Protected frontend routes (`ProtectedRoute`) and backend middleware (`protect`)
- Forced `customer` role on public registration (prevents privilege escalation)
- Editable user profile and default shipping address

### Checkout & Order Management
- Shipping details form with client-side and server-side validation (`zod`)
- Simulated payment method selection (`card_mock`, `upi_mock`, `cod`)
- **Trusted server-side pricing:** `POST /api/orders` ignores any client-submitted prices/totals and recomputes subtotals, discounts, shipping fee, tax, and final total directly from MongoDB product records
- Atomic conditional stock decrements with rollback on failure
- Unique readable order IDs (`KOVA-YYYYMMDD-XXXXXX`), confirmation screen, and order history page

### Admin Dashboard
- Role-based access control (`requireAdmin` middleware + guarded `/admin` route)
- Live metrics: Total Sales (excluding cancelled orders), Total Orders, Total Products, Total Registered Users, and low-stock count
- Product management: Add, edit, delete, search, and quick inline stock adjustments
- Order management: Filter orders by status and update order lifecycle status (cancelling an active order automatically restores product stock)

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS v4, React Router v6, Axios, Lucide Icons |
| **Backend** | Node.js, Express 4, Zod validation, Helmet, CORS, Express Rate Limit, bcryptjs, JWT |
| **Database** | MongoDB, Mongoose 8 |
| **Testing & Tooling** | Vitest, React Testing Library, Supertest, mongodb-memory-server, ESLint |

---

## Architecture Overview

```text
React + TypeScript SPA (client/)
        │  Axios (JWT Bearer header via interceptor)
        ▼
Express REST API (server/)
   ├── helmet / cors / rate-limit / JSON parser
   ├── validate (Zod schemas)
   ├── protect (JWT verify) & requireAdmin (RBAC)
   ├── controllers -> services (trusted order pricing)
   └── centralized errorHandler (consistent JSON format)
        │
        ▼
MongoDB via Mongoose (User, Product, Order)
```

For deeper architectural details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
For full endpoint contracts, see [docs/API.md](docs/API.md).
A ready-to-import Postman collection is available at [docs/kova-ecommerce.postman_collection.json](docs/kova-ecommerce.postman_collection.json).

---

## Project Structure

```text
student-ecommerce/
├── client/
│   ├── public/images/          # Cohesive studio photography (hero + 12 products)
│   ├── src/
│   │   ├── components/         # Navbar, Footer, ProductCard, CartDrawer, ProtectedRoute, Feedback
│   │   ├── context/            # AuthContext, CartContext, ToastContext
│   │   ├── hooks/              # useDebounce
│   │   ├── pages/              # Storefront, Auth, Account, Checkout, Orders, AdminDashboard
│   │   ├── services/           # Axios client & API service modules
│   │   ├── tests/              # Vitest + React Testing Library suites
│   │   ├── types/              # TypeScript domain & API interfaces
│   │   └── utils/              # Cart math, currency/date formatting, error extraction
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/             # Environment loader & Mongoose connection
│   │   ├── controllers/        # Auth, Product, Order, Admin controllers
│   │   ├── middleware/         # JWT auth, RBAC, Zod validator, error handler
│   │   ├── models/             # User, Product, Order Mongoose schemas
│   │   ├── routes/             # Express routers
│   │   ├── scripts/            # seed.js, seedRunner.js, devMemory.js
│   │   ├── services/           # Order pricing & atomic inventory reservation
│   │   ├── tests/              # Supertest + mongodb-memory-server API tests
│   │   ├── utils/              # AppError, apiResponse, jwt, validators, seedData
│   │   ├── app.js              # Express app factory
│   │   └── server.js           # Production/dev server entrypoint
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   └── kova-ecommerce.postman_collection.json
├── .env.example
├── .gitignore
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested on Node.js 24)
- npm 9+
- MongoDB (local daemon or MongoDB Atlas URI) — *or* use the optional `dev:server:memory` script powered by `mongodb-memory-server` for quick local exploration without installing MongoDB.

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example env files:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `server/.env` with your MongoDB URI and a strong random `JWT_SECRET`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/student-ecommerce
JWT_SECRET=your_strong_random_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@kovastore.example
ADMIN_PASSWORD=ChangeMeAdmin123!
```

### 3. Seed Sample Data (MongoDB)
```bash
npm run seed
```
This idempotently creates 12 products, 2 sample orders, and demo accounts:
- **Admin:** `admin@kovastore.example` / `ChangeMeAdmin123!` (configurable via `.env`)
- **Customer:** `alex@kovastore.example` / `CustomerPassword123!`

### 4. Run Development Servers

**One command (starts both backend & frontend together):**
```bash
npm run dev
```
*(Or, if MongoDB is not installed locally, start an ephemeral pre-seeded MongoDB + backend + frontend in one command:)*
```bash
npm run dev:memory
```

You can also start them separately in two terminals:

**Backend (with persistent MongoDB):**
```bash
npm run dev:server
```
*(Or in-memory MongoDB: `npm run dev:server:memory`)*

**Frontend (Vite dev server at `http://localhost:5173`):**
```bash
npm run dev:client
```

---

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register new customer account |
| `POST` | `/api/auth/login` | Public | Sign in and receive JWT |
| `GET` | `/api/auth/profile` | Auth | Get current user profile |
| `PUT` | `/api/auth/profile` | Auth | Update profile & shipping address |
| `GET` | `/api/products` | Public | Search, filter, sort, paginate products |
| `GET` | `/api/products/:id` | Public | Get product details + related products |
| `POST` | `/api/products` | Admin | Create product |
| `PUT` | `/api/products/:id` | Admin | Update product / stock |
| `DELETE` | `/api/products/:id` | Admin | Delete product |
| `POST` | `/api/orders` | Auth | Create order (server-computed totals) |
| `GET` | `/api/orders` | Auth | List authenticated user's orders |
| `GET` | `/api/orders/:id` | Auth (owner/admin) | View single order details |
| `GET` | `/api/admin/dashboard` | Admin | KPI totals & recent orders |
| `GET` | `/api/admin/orders` | Admin | List all orders (filterable by status) |
| `PUT` | `/api/admin/orders/:id/status` | Admin | Update order status |

All responses follow a consistent envelope:
```json
{ "success": true, "data": { ... }, "message": "..." }
```
Errors return:
```json
{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }
```

---

## Testing, Linting & Production Build

```bash
# Run ESLint across server & client
npm run lint

# Run backend unit & HTTP security/RBAC tests (Vitest + Supertest, zero DB download needed)
npm run test:server

# Run full backend MongoDB integration tests (uses TEST_MONGODB_URI or downloads mongodb-memory-server binary)
npm --prefix server run test:integration

# Run frontend unit & component tests (Vitest + React Testing Library)
npm run test:client

# Run default test suites (server unit/HTTP + client)
npm test

# Build optimized frontend bundle
npm run build
```

---

## Security Practices
- Passwords hashed with `bcryptjs` and excluded from queries by default (`select: false`)
- Signed JWT verification on every protected route; role escalation blocked on registration
- Admin RBAC enforced server-side on product mutations and `/api/admin/*` endpoints
- Ownership check prevents customers from reading other users' orders
- Order totals and stock availability recomputed strictly from MongoDB inside the backend
- Request payloads validated with Zod schemas; body size limited to `200kb`
- Rate limiting on `/api/auth/register` and `/api/auth/login`
- Security headers via `helmet` and origin-restricted `cors`
- Production error handler suppresses internal stack traces and raw DB errors
- `.env` files ignored in `.gitignore`

---

## Known Limitations
- Payments are simulated (`card_mock`, `upi_mock`, `cod`) with no third-party payment gateway integration
- Product images in the seed catalog are stored statically under `client/public/images/` (no cloud object upload pipeline)
- `dev:server:memory` data resets when the server stops; configure a real `MONGODB_URI` for durable persistence
- Email notifications (order confirmation emails, password resets) are not configured in this educational build
- Inventory reservation uses atomic conditional updates with rollback rather than multi-document MongoDB transactions so it remains compatible with standalone MongoDB deployments

#   K O V A - F u l l - S t a c k - E - C o m m e r c e - P l a t f o r m  
 #   K O V A - F u l l - S t a c k - E - C o m m e r c e - P l a t f o r m  
 
# KOVA – Full-Stack E-Commerce Platform

A modern, responsive, full-stack e-commerce application built using **React, TypeScript, Tailwind CSS, Node.js, Express, and MongoDB**.

KOVA provides a complete online shopping experience with product discovery, secure authentication, shopping cart management, order processing, simulated checkout, inventory management, and an administrative dashboard.

> **Educational Disclaimer:** Payment options are simulated only (mock card, mock UPI, and cash on delivery). No real payment credentials or banking transactions are collected or processed.

---

## Features

### 1. Storefront & Shopping Experience
- Modern homepage with hero section, product showcases, and category cards.
- Product catalog with real-time debounced search.
- Search by product name, description, and SKU.
- Category filtering and multiple sorting options.
- Product detail pages with ratings, discounts, stock status, and specifications.
- Shopping cart with persistent local storage.
- Live free-shipping progress indicator.
- Automatic subtotal, tax, shipping, and total calculations.
- Responsive interface for mobile, tablet, and desktop.

### 2. Authentication & User Accounts
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected frontend and backend routes.
- Role-based access control.
- Customer profile management.
- Editable default shipping address.
- Prevention of duplicate email registrations and public role escalation.

### 3. Checkout & Order Management
- Shipping information form with Zod validation.
- Simulated card, UPI, and cash-on-delivery payment options.
- Server-side order price calculation using MongoDB product records.
- Protection against client-submitted price manipulation.
- Atomic inventory updates with rollback on failure.
- Unique order IDs.
- Order confirmation and order history.
- Automatic stock restoration when eligible orders are cancelled.

### 4. Admin Dashboard
- Secure administrator access.
- Dashboard with sales, orders, products, users, and low-stock metrics.
- Add, edit, delete, and search products.
- Quick inventory adjustments.
- View and filter customer orders.
- Update order statuses.
- Inventory restoration when active orders are cancelled.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 |
| API Communication | Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose 8 |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| Security | Helmet, CORS, Express Rate Limit |
| Testing | Vitest, React Testing Library, Supertest |
| Development Tools | ESLint, npm |

---

## Architecture Overview

```text
React + TypeScript Frontend
          |
          | Axios + JWT Authentication
          v
      Express REST API
          |
          | Middleware
          | - Authentication
          | - Role-based Access Control
          | - Zod Validation
          | - Security and Rate Limiting
          |
          v
 Controllers and Services
          |
          | Trusted Order Pricing
          | Inventory Management
          v
 MongoDB + Mongoose
          |
          | User
          | Product
          | Order
```

For detailed architecture, refer to [Architecture Documentation](docs/ARCHITECTURE.md).

For API specifications, refer to [API Documentation](docs/API.md).

Postman collection: [KOVA API Collection](docs/kova-ecommerce.postman_collection.json).

---

## Project Structure

```text
student-ecommerce/
├── client/
│   ├── public/images/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   └── kova-ecommerce.postman_collection.json
│
├── .env.example
├── .gitignore
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18 or later.
- npm 9 or later.
- MongoDB local installation or MongoDB Atlas connection.
- Git.

An optional in-memory development mode is also available using `mongodb-memory-server`.

### 1. Clone the Repository

```bash
git clone https://github.com/gokulakrishnan-75/KOVA-Full-Stack-E-Commerce-Platform.git
cd KOVA-Full-Stack-E-Commerce-Platform
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Configure Environment Variables

Create environment files from the provided examples.

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Configure `server/.env` with your database connection and a strong JWT secret.

Example:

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

Use your own secure credentials for local development. Never commit real secrets to GitHub.

### 4. Seed Sample Data

```bash
npm run seed
```

The seed script creates sample products, orders, and demonstration accounts.

**Demo accounts:**

| Role | Email | Password |
|---|---|---|
| Admin | admin@kovastore.example | ChangeMeAdmin123! |
| Customer | alex@kovastore.example | CustomerPassword123! |

Change the default administrator credentials before using the application beyond local demonstration.

### 5. Run the Application

Start both frontend and backend:

```bash
npm run dev
```

Alternatively, use the in-memory development environment:

```bash
npm run dev:memory
```

You can also run each service separately.

**Backend:**

```bash
npm run dev:server
```

**Frontend:**

```bash
npm run dev:client
```

Frontend development URL:

```text
http://localhost:5173
```

---

## API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | API health check |
| POST | `/api/auth/register` | Public | Register customer |
| POST | `/api/auth/login` | Public | Authenticate user |
| GET | `/api/auth/profile` | Auth | Get user profile |
| PUT | `/api/auth/profile` | Auth | Update user profile |
| GET | `/api/products` | Public | Search and filter products |
| GET | `/api/products/:id` | Public | Get product details |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| POST | `/api/orders` | Auth | Create an order |
| GET | `/api/orders` | Auth | Get customer orders |
| GET | `/api/orders/:id` | Auth | Get order details |
| GET | `/api/admin/dashboard` | Admin | Dashboard metrics |
| GET | `/api/admin/orders` | Admin | Manage orders |
| PUT | `/api/admin/orders/:id/status` | Admin | Update order status |

### API Response Format

Successful response:

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

Error response:

```json
{
  "success": false,
  "message": "Request failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

---

## Testing & Quality Assurance

Run the following commands to test and validate the application.

**Linting:**

```bash
npm run lint
```

**Backend unit and HTTP tests:**

```bash
npm run test:server
```

**Backend integration tests:**

```bash
npm --prefix server run test:integration
```

**Frontend tests:**

```bash
npm run test:client
```

**Run default test suites:**

```bash
npm test
```

**Production frontend build:**

```bash
npm run build
```

---

## Security Practices

- Password hashing using bcryptjs.
- Signed JWT authentication.
- Server-side role-based access control.
- Protected administrative endpoints.
- User ownership verification for orders.
- Server-side order price calculations.
- Atomic conditional inventory updates.
- Request validation using Zod.
- API security headers using Helmet.
- Restricted cross-origin requests.
- Authentication rate limiting.
- Centralized error handling.
- Environment variables excluded through `.gitignore`.

---

## Known Limitations

- Payment processing is simulated; no real payment gateway is integrated.
- Product images are served from local static assets.
- In-memory database contents reset when the server stops.
- Email notifications and password recovery are not configured.
- Inventory rollback is implemented without requiring multi-document MongoDB transactions.

---

## Project Information

**Project:** KOVA – Full-Stack E-Commerce Platform

**Category:** Full-Stack Web Development

**Frontend:** React + TypeScript

**Backend:** Node.js + Express

**Database:** MongoDB

**Repository:** [GitHub – KOVA E-Commerce Platform](https://github.com/gokulakrishnan-75/KOVA-Full-Stack-E-Commerce-Platform)

---

*Built as a full-stack educational project to demonstrate modern web development, backend engineering, database management, authentication, API security, and software testing.*

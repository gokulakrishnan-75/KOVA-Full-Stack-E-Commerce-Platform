# Architecture Documentation

## High-Level System Design

KOVA is structured as a clean two-app monorepo:
- **`client/`**: Single-page React 18 + TypeScript storefront built with Vite and Tailwind CSS v4.
- **`server/`**: Stateless Node.js + Express 4 REST API backed by MongoDB via Mongoose.

## Backend Layers

1. **Config (`server/src/config/`)**
   - Loads environment variables once via `env.js` and enforces presence of `JWT_SECRET` and `MONGODB_URI` in production.
   - Manages Mongoose connection lifecycle in `db.js`.

2. **Models (`server/src/models/`)**
   - `User`: Stores credentials (bcrypt hashed password, `select: false`), profile contact info, default address, and `role` (`customer` | `admin`).
   - `Product`: Stores SKU, catalog details, category enum, price, discount %, stock, rating, soldCount, featured flag, specs map, and JSON virtuals (`finalPrice`, `inStock`).
   - `Order`: Immutable snapshot of purchased items (`unitPrice`, `discount`, `finalUnitPrice`, `lineTotal`), shipping address, simulated payment metadata, server-computed totals, and fulfillment status.

3. **Services (`server/src/services/orderService.js`)**
   - Single source of truth for pricing (`FREE_SHIPPING_THRESHOLD = 100`, `STANDARD_SHIPPING_FEE = 9.99`, `TAX_RATE = 0.08`).
   - Merges duplicate cart line IDs, validates stock, atomically reserves inventory via conditional `$gte` updates, and rolls back decremented units if any subsequent step fails.

4. **Middleware (`server/src/middleware/`)**
   - `protect`: Verifies Bearer JWT, validates user existence, attaches `req.user`.
   - `requireAdmin`: Enforces `req.user.role === 'admin'`.
   - `validate`: Executes Zod schemas against request bodies and returns field-level 400 errors.
   - `errorHandler`: Normalizes Mongoose `CastError`, `ValidationError`, duplicate key (`11000`), malformed JSON, and custom `AppError` instances into uniform JSON responses.

5. **Controllers & Routes**
   - Thin controllers delegate business logic to models/services and reply via `sendSuccess`.
   - `app.js` exports `createApp()` separately from `server.js` so Supertest integration tests run without binding an OS port.

## Frontend Layers

1. **State Management (`client/src/context/`)**
   - `AuthContext`: Hydrates session from `localStorage` token via `GET /api/auth/profile`, listens for global `401` logout events, exposes `login`, `register`, `logout`, `updateProfile`.
   - `CartContext`: Persists shopping bag in `localStorage`, enforces stock bounds on add/update, computes derived totals using pure helpers in `src/utils/cart.ts`.
   - `ToastContext`: Non-blocking feedback notifications.

2. **Service Layer (`client/src/services/`)**
   - Shared Axios instance injects JWT headers automatically and surfaces unauthorized events.
   - Dedicated API modules (`authService`, `productService`, `orderService`, `adminService`) isolate HTTP contracts from React components.

3. **Routing & Pages (`client/src/pages/`)**
   - Public: `/`, `/products`, `/products/:id`, `/cart`, `/login`, `/register`.
   - Authenticated: `/checkout`, `/orders`, `/orders/:id`, `/profile`.
   - Admin-only: `/admin`.


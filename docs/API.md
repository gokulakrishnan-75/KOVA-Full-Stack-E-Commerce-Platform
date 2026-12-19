# REST API Reference

Base URL: `http://localhost:5000/api`

## Response Format

### Success
```json
{
  "success": true,
  "message": "Optional human-readable message",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 24,
    "total": 12,
    "totalPages": 1
  }
}
```

### Error
```json
{
  "success": false,
  "message": "Clear error summary",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

---

## Authentication

### `POST /auth/register`
Creates a customer account (role is always forced to `customer`).
- **Body:** `{ name, email, password, phone? }`
- **201 Created:** `{ token, user }`
- **409 Conflict:** Duplicate email

### `POST /auth/login`
Authenticates an existing user.
- **Body:** `{ email, password }`
- **200 OK:** `{ token, user }`
- **401 Unauthorized:** Invalid credentials

### `GET /auth/profile` *(Auth required)*
Returns the authenticated user's profile.

### `PUT /auth/profile` *(Auth required)*
Updates `name`, `phone`, and/or `address` (`street`, `city`, `state`, `postalCode`).

---

## Products

### `GET /products`
Query parameters:
- `search`: case-insensitive match across name, description, SKU, category
- `category`: `Electronics` | `Audio` | `Workspace` | `Accessories` | `Home & Living` | `All`
- `sort`: `popular` | `price_asc` | `price_desc` | `rating` | `newest`
- `featured`: `true`
- `inStock`: `true`
- `page`, `limit`

### `GET /products/:id`
Returns `{ product, related }` (up to 4 related items in the same category).
- **400:** Invalid ObjectId format
- **404:** Product not found

### `POST /products` *(Admin required)*
Creates a new catalog product.

### `PUT /products/:id` *(Admin required)*
Partially updates a product (price, discount, stock, details, featured flag).

### `DELETE /products/:id` *(Admin required)*
Deletes a product from the catalog.

---

## Orders *(Auth required)*

### `POST /orders`
Places a simulated order. All pricing and stock validation occur server-side from MongoDB.
- **Body:**
```json
{
  "items": [{ "productId": "<ObjectId>", "quantity": 2 }],
  "shippingAddress": {
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "phone": "+1 555 014 2288",
    "address": "420 Market Street",
    "city": "San Francisco",
    "state": "CA",
    "postalCode": "94105"
  },
  "paymentMethod": "card_mock"
}
```
- **201 Created:** `{ order }`
- **400:** Empty cart or validation failure
- **409:** Insufficient stock

### `GET /orders`
Returns the authenticated user's orders sorted newest first.

### `GET /orders/:id`
Returns a single order if owned by the requester or if requester is an admin.

---

## Admin *(Admin required)*

### `GET /admin/dashboard`
Returns `{ stats: { totalProducts, totalUsers, totalOrders, totalSales, lowStockCount, ordersByStatus }, recentOrders }`.

### `GET /admin/orders?status=all|pending|processing|shipped|delivered|cancelled`
Lists all customer orders.

### `PUT /admin/orders/:id/status`
Updates order status (`pending`, `processing`, `shipped`, `delivered`, `cancelled`). Transitioning an active order to `cancelled` restores item quantities to inventory.


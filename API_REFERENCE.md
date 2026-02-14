# API Reference - Inventory Management System

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication

All endpoints (except auth) require JWT Bearer token in Authorization header:

```
Authorization: Bearer <access_token>
```

### Get Access Token
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "role": "admin"
    }
  }
}
```

## Common Response Format

All responses follow this format:

```json
{
  "statusCode": 200,
  "message": "Success",
  "data": { /* response data */ },
  "timestamp": "2024-02-15T10:30:00Z",
  "path": "/api/v1/products",
  "method": "GET",
  "responseTime": 45
}
```

## Pagination & Filtering

Most `GET` endpoints support pagination and filtering:

```
GET /products?page=1&limit=20&search=shirt&sortBy=name&sortOrder=asc
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)
- `search`: Search in name/description
- `sortBy`: Field to sort by
- `sortOrder`: `asc` or `desc` (default: asc)

## Authentication Endpoints

### POST /auth/register
Register new user account.

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:** `201 Created`

---

### POST /auth/login
Login to get access and refresh tokens.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response:** `200 OK`

---

### POST /auth/refresh
Get new access token using refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:** `200 OK` (new accessToken)

---

### POST /auth/logout
Logout user (invalidate refresh token).

**Response:** `200 OK`

---

### POST /auth/change-password
Change user password.

**Request:**
```json
{
  "oldPassword": "OldPassword123!",
  "newPassword": "NewPassword123!"
}
```

**Response:** `200 OK`

## User Endpoints

### POST /users
Create new user (Admin only).

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "manager"
}
```

**Response:** `201 Created`

---

### GET /users
Get all users with pagination and search.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `search`: Search by name or email
- `status`: Filter by status (active, inactive, suspended, locked)

**Response:** `200 OK`

---

### GET /users/:id
Get user by ID.

**Response:** `200 OK`

---

### PUT /users/:id
Update user details.

**Request:**
```json
{
  "firstName": "Jane",
  "lastName": "Updated",
  "status": "active"
}
```

**Response:** `200 OK`

---

### DELETE /users/:id
Delete user (soft delete).

**Response:** `200 OK`

## Product Endpoints

### POST /products
Create product (Manager+).

**Request:**
```json
{
  "sku": "PROD-001",
  "name": "Cotton T-Shirt",
  "description": "Premium cotton",
  "barcode": "1234567890123",
  "category": "507f1f77bcf86cd799439011",
  "brand": "507f1f77bcf86cd799439012",
  "pricing": {
    "cost": 100,
    "selling": 250,
    "wholesale": 180
  },
  "variants": [
    {
      "size": "M",
      "color": "Red"
    }
  ],
  "reorderLevel": 50
}
```

**Response:** `201 Created`

---

### GET /products
Get all products.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `category`: Filter by category ID
- `search`: Search by name/SKU
- `inStock`: Filter in/out of stock

**Response:** `200 OK`

---

### GET /products/:id
Get product details.

**Response:** `200 OK`

---

### PUT /products/:id
Update product.

**Response:** `200 OK`

---

### DELETE /products/:id
Delete product.

**Response:** `200 OK`

## Category Endpoints

### POST /categories
Create category.

**Request:**
```json
{
  "name": "T-Shirts",
  "description": "Cotton and blended t-shirts",
  "slug": "t-shirts",
  "parentCategory": "507f1f77bcf86cd799439011"
}
```

**Response:** `201 Created`

---

### GET /categories
Get all categories.

**Response:** `200 OK`

---

### GET /categories/:id
Get category details.

**Response:** `200 OK`

---

### PUT /categories/:id
Update category.

**Response:** `200 OK`

---

### DELETE /categories/:id
Delete category.

**Response:** `200 OK`

## Brand Endpoints

### POST /brands
Create brand.

**Request:**
```json
{
  "name": "Premium Threads",
  "description": "Premium clothing brand",
  "contactEmail": "info@brand.com",
  "contactPhone": "+1-800-123-4567",
  "address": "123 Brand Street",
  "city": "New York"
}
```

**Response:** `201 Created`

---

### GET /brands
Get all brands.

**Response:** `200 OK`

---

### GET /brands/:id
Get brand details.

**Response:** `200 OK`

---

### PUT /brands/:id
Update brand.

**Response:** `200 OK`

---

### DELETE /brands/:id
Delete brand.

**Response:** `200 OK`

## Supplier Endpoints

### POST /suppliers
Create supplier.

**Request:**
```json
{
  "name": "Cotton Mills Ltd",
  "contactPerson": "John Supplier",
  "email": "supplier@mills.com",
  "phone": "+1-800-555-0001",
  "address": "123 Mill Street",
  "city": "Manchester",
  "paymentTerms": 30,
  "creditLimit": 100000,
  "bankName": "Bank of Mills",
  "accountNumber": "123456789"
}
```

**Response:** `201 Created`

---

### GET /suppliers
Get all suppliers.

**Response:** `200 OK`

---

### GET /suppliers/:id
Get supplier details.

**Response:** `200 OK`

---

### PUT /suppliers/:id
Update supplier.

**Response:** `200 OK`

---

### DELETE /suppliers/:id
Delete supplier.

**Response:** `200 OK`

## Customer Endpoints

### POST /customers
Create customer.

**Request:**
```json
{
  "name": "Fashion Retail Store",
  "type": "retail",
  "contactPerson": "Jane Retail",
  "email": "jane@fashion.com",
  "phone": "+1-800-777-0001",
  "address": "456 Retail Street",
  "city": "New York",
  "creditLimit": 50000
}
```

**Response:** `201 Created`

---

### GET /customers
Get all customers.

**Query Parameters:**
- `type`: Filter by type (retail, wholesale, both)

**Response:** `200 OK`

---

### GET /customers/:id
Get customer details.

**Response:** `200 OK`

---

### PUT /customers/:id
Update customer.

**Response:** `200 OK`

---

### DELETE /customers/:id
Delete customer.

**Response:** `200 OK`

## Warehouse Endpoints

### POST /warehouses
Create warehouse.

**Request:**
```json
{
  "name": "Main Warehouse",
  "location": "New York",
  "address": "789 Warehouse Ave",
  "capacity": 50000,
  "manager": "507f1f77bcf86cd799439011"
}
```

**Response:** `201 Created`

---

### GET /warehouses
Get all warehouses.

**Response:** `200 OK`

---

### GET /warehouses/:id
Get warehouse details.

**Response:** `200 OK`

## Inventory Endpoints

### GET /inventory
Get inventory levels.

**Query Parameters:**
- `warehouse`: Filter by warehouse ID
- `product`: Filter by product ID
- `lowStock`: Show only low stock items

**Response:** `200 OK`

---

### GET /inventory/:id
Get inventory details.

**Response:** `200 OK`

---

### PUT /inventory/:id
Update inventory quantity.

**Request:**
```json
{
  "quantity": 100
}
```

**Response:** `200 OK`

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "data": {
    "email": ["Email must be valid"],
    "password": ["Password too weak"]
  }
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "code": "INVALID_CREDENTIALS"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions",
  "code": "FORBIDDEN"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "code": "NOT_FOUND"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Resource already exists",
  "code": "CONFLICT"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "code": "INTERNAL_ERROR"
}
```

## Rate Limiting

- Rate limit: 100 requests per 15 minutes
- Header: `X-RateLimit-Remaining`
- Reset time in header: `X-RateLimit-Reset`

## HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation failed |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate/conflict |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Unexpected server error |

## Testing with cURL

```bash
# Get login token
TOKEN=$(curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}' \
  | jq -r '.data.accessToken')

# Get products
curl -X GET http://localhost:3000/api/v1/products \
  -H "Authorization: Bearer $TOKEN"
```

## Swagger Documentation

Full API documentation available at:
```
http://localhost:3000/api/docs
```

---

**Version**: 1.0.0  
**Last Updated**: February 2026

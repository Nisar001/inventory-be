# Getting Started Guide - Inventory Management System

## Quick Start (5 minutes)

### 1. Prerequisites
- Node.js 18+ installed
- MongoDB running locally or MongoDB Atlas account
- npm or yarn package manager

### 2. Installation
```bash
# Clone repository
git clone <repository-url>
cd inventory-be

# Install dependencies
npm install
```

### 3. Environment Setup
```bash
# Copy example env file
cp .env.example .env

# Edit with your MongoDB URI and JWT secrets
nano .env  # or edit with your preferred editor
```

**Minimal .env for local development:**
```env
NODE_ENV=development
APP_PORT=3000
DATABASE_URL=mongodb://localhost:27017/inventory_db
JWT_SECRET=your_secret_key_min_32_chars_here_!!!
JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars!!!
CORS_ORIGIN=http://localhost:3000
```

### 4. Start MongoDB (if local)
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:6
```

### 5. Run Application
```bash
# Development mode (with auto-reload)
npm run start:dev

# Application ready at:
# App: http://localhost:3000/api/v1
# Docs: http://localhost:3000/api/docs
```

## First API Test

### 1. Register a User
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!",
    "firstName": "Admin",
    "lastName": "User"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!"
  }'
```

**Save the `accessToken` from response**

### 3. Test Protected Endpoint
```bash
curl -X GET http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Use Postman for Easier Testing

### 1. Import Collection
1. Open Postman
2. Click "Import"
3. Select `postman_collection.json` file
4. Click "Import"

### 2. Configure Variables
1. Click on collection
2. Go to "Variables" tab
3. Set `base_url` = `http://localhost:3000/api/v1`
4. After login, set `access_token` from response

### 3. Run Examples
- Click on any endpoint
- Click "Send"
- View response

## Project Structure

```
inventory-be/
├── src/
│   ├── common/              # Shared utilities
│   │   ├── decorators/      # @Roles, @Public decorators
│   │   ├── filters/         # Global exception filter
│   │   ├── guards/          # JWT, Roles guards
│   │   ├── interceptors/    # Response standardization
│   │   ├── strategies/      # Passport JWT strategy
│   │   ├── helpers/         # Password, Date, String helpers
│   │   ├── logger/          # Custom logger service
│   │   ├── middlewares/     # Sanitization middleware
│   │   └── constants/       # App constants
│   │
│   ├── config/              # Configuration files
│   │   ├── jwt.config.ts
│   │   ├── mongoose.config.ts
│   │   └── cors.config.ts
│   │
│   ├── database/            # MongoDB setup
│   │   └── database.module.ts
│   │
│   ├── modules/             # Feature modules
│   │   ├── auth/            # Authentication (100% complete)
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   └── dtos/
│   │   │
│   │   ├── users/           # User management (100% complete)
│   │   ├── roles/           # Role management (100% complete)
│   │   ├── products/        # Products (100% complete)
│   │   ├── categories/      # Categories (100% complete)
│   │   ├── brands/          # Brands (100% complete)
│   │   ├── suppliers/       # Suppliers
│   │   ├── customers/       # Customers
│   │   ├── warehouses/      # Warehouses
│   │   ├── inventory/       # Stock levels
│   │   ├── purchases/       # Purchase orders
│   │   ├── sales/           # Sales orders
│   │   ├── invoices/        # Invoicing
│   │   ├── payments/        # Payments
│   │   ├── returns/         # Returns management
│   │   ├── stock-transfers/ # Inter-warehouse transfers
│   │   ├── stock-adjustments/ # Stock corrections
│   │   ├── discounts/       # Discount management
│   │   ├── tax/             # Tax configurations
│   │   ├── pricing/         # Pricing management
│   │   ├── expenses/        # Expense tracking
│   │   ├── audit-logs/      # Audit trail
│   │   ├── reports/         # Reports & analytics
│   │   └── dashboard/       # Dashboard metrics
│   │
│   ├── app.module.ts        # Root module
│   └── main.ts              # Application entry point
│
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
├── .env                     # Environment variables
├── .env.example             # Example env template
├── README.md                # Project overview
├── API_REFERENCE.md         # Complete API docs
├── DEPLOYMENT.md            # Deployment guide
├── GETTING_STARTED.md       # This file
└── postman_collection.json  # Postman collection
```

## Key Features Overview

### Authentication & Authorization
- JWT-based authentication
- Role-Based Access Control (RBAC)
- 6 predefined roles: admin, manager, supervisor, user, viewer, guest
- Automatic token refresh capability
- Account lockout after failed attempts

### Database
- MongoDB document database
- Mongoose ODM for schema management
- Pre-configured indexes for performance
- Soft delete support on all entities
- 20+ schemas covering all business entities

### API Features
- RESTful API design
- Comprehensive input validation
- Pagination & filtering on list endpoints
- Search functionality
- Standardized response format
- Global exception handling
- Request/response logging

### Security
- Password hashing with bcryptjs
- Rate limiting (100 requests/15min)
- Input sanitization
- SQL/NoSQL injection prevention
- CORS configuration
- Helmet security headers
- JWT token expiration

### Documentation
- Swagger/OpenAPI docs at `/api/docs`
- Postman collection included
- Complete API reference guide
- Deployment and setup guides

## Common Commands

```bash
# Development
npm run start:dev          # Start with auto-reload
npm run start:debug        # Start with debugging

# Production
npm run build              # Compile TypeScript
npm run start:prod         # Run compiled code

# Testing
npm run test              # Run unit tests
npm run test:cov          # With coverage
npm run test:e2e          # End-to-end tests

# Code quality
npm run lint              # Check code style
npm run format            # Auto-format code
npm audit                 # Check vulnerabilities
```

## Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production) | development |
| `APP_PORT` | Server port | 3000 |
| `DATABASE_URL` | MongoDB connection string | mongodb://localhost:27017/db |
| `JWT_SECRET` | Secret for signing JWT tokens | mySecretKey123 |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | myRefreshSecret123 |
| `CORS_ORIGIN` | Allowed frontend URLs | http://localhost:3000 |

## Database Initialization

MongoDB collections are automatically created when the application starts.

**Default collections:**
- users
- roles
- products
- categories
- brands
- suppliers
- customers
- warehouses
- inventory
- purchase_orders
- sales_orders
- invoices
- payments
- stock_transfers
- stock_adjustments
- returns
- discounts
- taxes
- pricing
- expenses
- audit_logs

## User Roles & Permissions

### Predefined Roles:
- **admin**: Full system access
- **manager**: Can manage business operations
- **supervisor**: Can view and update operations
- **user**: Regular user access
- **viewer**: Read-only access
- **guest**: Limited guest access

### Permission System:
- `auth:*` - Authentication operations
- `user:*` - User management
- `product:*` - Product management
- `sales:*` - Sales operations
- `purchase:*` - Purchase operations
- `inventory:*` - Inventory management
- And many more...

See [API_REFERENCE.md](API_REFERENCE.md) for complete endpoint list.

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Ensure MongoDB is running
```bash
# Start MongoDB
mongod

# Or in Docker
docker run -d -p 27017:27017 mongo:6
```

### Port 3000 Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill it (on Windows use netstat)
kill -9 <PID>
```

### JWT Secret Error
```
Error: JWT_SECRET not configured
```
**Solution**: Add JWT_SECRET to .env file (minimum 32 characters)

### Database Connection Timeout
**Solution**: 
- Increase timeout in `mongoose.config.ts`
- Check MongoDB server status
- Verify connection string
- Check firewall rules

## Next Steps

1. **Create Admin User**: Register via `/auth/register` or `POST /users`
2. **Setup Categories**: Create product categories
3. **Setup Brands**: Add brand information
4. **Add Products**: Import or create product catalog
5. **Configure Suppliers**: Add supplier information
6. **Setup Warehouses**: Define warehouse locations
7. **Initialize Inventory**: Set stock levels per warehouse

## API Documentation

View full API documentation:
- **Swagger UI**: http://localhost:3000/api/docs
- **API Reference**: [API_REFERENCE.md](API_REFERENCE.md)
- **Postman Collection**: Import `postman_collection.json`

## Additional Resources

- [Deployment Guide](DEPLOYMENT.md) - Production deployment instructions
- [API Reference](API_REFERENCE.md) - Complete API endpoint documentation
- [README](README.md) - Project overview
- [NestJS Documentation](https://docs.nestjs.com)
- [MongoDB Documentation](https://docs.mongodb.com)

## Support & Issues

For issues or questions:
1. Check [Troubleshooting](#troubleshooting) section
2. Review log files in `logs/` directory
3. Check Swagger documentation at `/api/docs`
4. Review code comments and TypeScript types

---

**Ready to start?**
```bash
npm run start:dev
# Visit http://localhost:3000/api/docs
```

Happy coding! 🚀

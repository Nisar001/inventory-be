# Inventory Management System Backend

Enterprise-grade inventory management backend system for wholesale and retail cloth business operations.

## 📋 Features

- **Complete Inventory Management**: Product management, warehouse operations, stock tracking
- **Multi-warehouse Support**: Manage inventory across multiple warehouse locations
- **Purchase & Sales Management**: Full procurement and sales order management
- **Financial Management**: Invoicing, payments, expenses, ledger tracking
- **RBAC (Role-Based Access Control)**: Comprehensive permissions system
- **Audit Logging**: Complete transaction tracking and audit trails
- **API Documentation**: Swagger/OpenAPI documentation
- **Production-Ready**: Fully optimized for enterprise deployments

## 🛠️ Tech Stack

- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (Access + Refresh Tokens)
- **Validation**: class-validator & class-transformer
- **Security**: Helmet, express-mongo-sanitize, Rate Limiting
- **Logging**: Morgan + Custom Logger Service
- **Documentation**: Swagger/OpenAPI
- **Environment**: .env based configuration

## 📦 Prerequisites

- Node.js >= 18.0.0
- MongoDB >= 5.0
- npm >= 9.0 or yarn >= 3.0

## ⚙️ Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create `.env` file:
```env
NODE_ENV=development
APP_PORT=3000
DATABASE_URL=mongodb://localhost:27017/inventory_db
JWT_SECRET=your_secure_jwt_secret_min_32_chars
JWT_REFRESH_SECRET=your_secure_refresh_secret
CORS_ORIGIN=http://localhost:3000
```

### 3. Start MongoDB
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

## 🚀 Running the Application

```bash
# Development
npm run start:dev

# Production
npm run build && npm run start:prod

# Testing
npm run test
```

## 📚 API Documentation

- **Swagger Docs**: http://localhost:3000/api/docs
- **API Base URL**: http://localhost:3000/api/v1
- **Authentication**: Bearer token required for all endpoints except auth

## 🔐 Security Features

- JWT Authentication (Access + Refresh Tokens)
- bcryptjs Password Hashing
- Rate Limiting & CORS Protection
- Helmet Security Headers
- Input Sanitization & Validation
- Role-Based Access Control (RBAC)
- Complete Audit Logging

## 📁 Project Structure

```
src/
  ├── common/          (Shared utilities, guards, filters)
  ├── config/          (Configuration files)
  ├── database/        (MongoDB setup)
  ├── modules/         (Feature modules)
  │   ├── auth/        (Authentication)
  │   ├── users/       (User management)
  │   ├── products/    (Product catalog)
  │   ├── inventory/   (Stock management)
  │   └── ...          (All business modules)
  ├── app.module.ts    (Root module)
  └── main.ts          (Entry point)
```

## 💾 Main Modules

- **Auth**: Login, register, JWT tokens
- **Users & Roles**: User management with RBAC
- **Products**: Product catalog, categories, brands
- **Inventory**: Stock tracking across warehouses
- **Procurement**: Suppliers, purchase orders
- **Sales**: Customers, sales orders, invoicing
- **Financial**: Payments, expenses, tax management
- **Operations**: Stock transfers, adjustments, returns
- **Reporting**: Sales, inventory, financial reports
- **Audit**: Complete transaction tracking

## 🏗️ Production Deployment

```bash
# Build
npm run build

# Environment (.env)
NODE_ENV=production
DATABASE_URL=mongodb+srv://user:pass@cluster.mongodb.net/db

# Run
npm run start:prod
```

## 📝 API Usage Example

```bash
# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'

# Get Products
curl -X GET http://localhost:3000/api/v1/products \
  -H "Authorization: Bearer {access_token}"
```

## 🧪 Testing

```bash
npm run test
npm run test:cov
npm run test:e2e
```

## 📊 Database Collections

- users, roles, products, categories, brands
- suppliers, customers, warehouses, inventory
- purchase_orders, sales_orders, invoices, payments
- stock_transfers, stock_adjustments, returns
- discounts, taxes, pricing, expenses
- audit_logs

## 🔍 Key Endpoints

**Auth**
- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout

**Products**
- POST /products
- GET /products
- GET /products/:id
- PUT /products/:id
- DELETE /products/:id

**Inventory**
- GET /inventory
- PUT /inventory/:id

**And many more...**

See Swagger docs for complete API reference.

## 🛠️ Troubleshooting

**MongoDB not connecting**: Check DATABASE_URL and ensure MongoDB service is running
**Port already in use**: Change APP_PORT in .env or kill process: `lsof -i :3000` / `netstat -ano | findstr :3000`
**JWT errors**: Verify JWT_SECRET is set and token format is correct

## 📄 License

Proprietary - Inventory Management System

---

**Version**: 1.0.0  
**Last Updated**: February 2026

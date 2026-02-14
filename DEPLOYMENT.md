# Deployment Guide - Inventory Management System Backend

## Development Environment Setup

### Prerequisites
- Node.js 18+ 
- MongoDB 5.0+
- npm 9+ or yarn 3+
- Git

### Installation Steps

1. **Clone Repository**
```bash
git clone <repository-url>
cd inventory-be
```

2. **Install Dependencies**
```bash
npm install
```

3. **Configure Environment**
```bash
cp .env.example .env
# Edit .env with your development settings
```

4. **Start MongoDB (Local)**
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

5. **Run Development Server**
```bash
npm run start:dev
# Server runs at http://localhost:3000
# API Documentation: http://localhost:3000/api/docs
```

## Production Deployment

### Pre-Deployment Checklist

- [ ] All environment variables configured in `.env`
- [ ] JWT secrets are strong (32+ characters)
- [ ] Database URL points to MongoDB production instance
- [ ] CORS origin is set to your frontend domain
- [ ] SSL certificates obtained (for HTTPS)
- [ ] Rate limiting configured appropriately
- [ ] Logging level set to `info` or `warn`
- [ ] Database backups configured
- [ ] Error monitoring (Sentry, etc.) configured

### Environment Configuration (.env)

```env
# Production Settings
NODE_ENV=production
APP_PORT=3000
APP_NAME=Inventory Management System

# MongoDB Production
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/inventory_db?retryWrites=true&w=majority

# Strong JWT Secrets (Generate with: openssl rand -base64 32)
JWT_SECRET=<generated_secure_secret>
JWT_REFRESH_SECRET=<generated_secure_secret>
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# CORS for Production
CORS_ORIGIN=https://yourdomain.com,https://api.yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log
```

### Build for Production

```bash
# Clean build
npm run build

# The compiled code will be in dist/
```

### Run Production Server

```bash
# Start production server
npm run start:prod

# Or with process manager (PM2)
pm2 start dist/main.js --name inventory-api --instances max
```

## Docker Deployment

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]
```

### Docker Compose

```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: password

  inventory-api:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DATABASE_URL: mongodb://root:password@mongodb:27017/inventory_db?authSource=admin
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
    depends_on:
      - mongodb
    restart: always

volumes:
  mongo_data:
```

**Build and Run:**
```bash
docker-compose up -d
```

## Cloud Deployment Options

### AWS EC2 + RDS MongoDB

1. **Launch EC2 Instance**
   - AMI: Amazon Linux 2 or Ubuntu 20.04
   - Instance Type: t2.micro (free tier) or t3.small
   - Security Groups: Allow ports 80, 443, 3000

2. **Install Node.js**
```bash
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

3. **Deploy Application**
```bash
git clone <repository>
cd inventory-be
npm install
npm run build
```

4. **Use MongoDB Atlas**
   - Create MongoDB Atlas account
   - Create cluster
   - Get connection string
   - Add to .env

5. **Start Server with PM2**
```bash
npm install -g pm2
pm2 start dist/main.js --name inventory-api
pm2 startup
pm2 save
```

### Heroku Deployment

1. **Install Heroku CLI**
```bash
npm install -g heroku
heroku login
```

2. **Create Heroku App**
```bash
heroku create inventory-management-api
```

3. **Add MongoDB Atlas**
```bash
heroku addons:create mongolab:sandbox
```

4. **Configure Environment Variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=<your_secret>
heroku config:set JWT_REFRESH_SECRET=<your_secret>
```

5. **Deploy**
```bash
git push heroku main
```

### Vercel Deployment (Serverless)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Deploy**
```bash
vercel --prod
```

3. **Configure Environment Variables in Vercel Dashboard**

## Database Backups

### MongoDB Backup via Atlas

1. Click "Backup" in Atlas dashboard
2. Create backup manually or enable automatic backups
3. Download backup snapshots

### Local Backup

```bash
mongodump --uri "mongodb://localhost:27017" --out backup/

# Restore
mongorestore --uri "mongodb://localhost:27017" backup/
```

## Monitoring & Logging

### Application Logs
```bash
# View logs (PM2)
pm2 logs inventory-api

# View logs (Docker)
docker-compose logs inventory-api -f
```

### Health Check Endpoint

Add this to your monitoring:
```bash
curl http://localhost:3000/api/health
```

### Error Tracking (Sentry)

1. Create Sentry account
2. Create project
3. Install Sentry package
4. Add to `main.ts`:
```typescript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

## Performance Optimization

### Database Indexing
- All collections have proper indexes
- Use MongoDB Compass to verify

### Caching
- Implement Redis caching for frequently accessed data
- Cache user roles and permissions

### Rate Limiting
- Configured in `main.ts`
- Adjust `RATE_LIMIT_MAX_REQUESTS` as needed

## Security Best Practices

1. **Use HTTPS**: Deploy behind reverse proxy (Nginx)
2. **Environment Variables**: Never commit `.env` file
3. **JWT Secrets**: Use strong, randomly generated secrets
4. **Database Authentication**: Always use password-protected MongoDB
5. **CORS**: Configure only for your frontend domain
6. **Input Validation**: All DTOs validate input
7. **SQL Injection**: MongoDB sanitization enabled
8. **Rate Limiting**: Protect against brute force attacks

## Scaling the Application

### Horizontal Scaling
```bash
# With PM2 Cluster Mode
pm2 start dist/main.js -i max --name inventory-api
```

### Load Balancing
- Use Nginx or AWS ELB
- Route traffic to multiple instances

### Database Optimization
- Use MongoDB sharding for large datasets
- Enable connection pooling (Mongoose handles this)

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### MongoDB Connection Failed
- Verify DATABASE_URL is correct
- Ensure MongoDB service is running
- Check firewall rules

### JWT Token Expired
- Tokens expire after JWT_EXPIRES_IN
- Use refresh endpoint to get new token
- Frontend should store and refresh tokens

### Out of Memory
- Increase Node.js heap size:
```bash
NODE_OPTIONS=--max-old-space-size=4096 npm run start:prod
```

## Performance Monitoring

### Application Metrics
- Response time
- Error rates
- Database query performance
- API endpoint usage

### Tools
- Datadog
- New Relic
- CloudWatch (AWS)
- PM2 Plus

## Maintenance

### Regular Updates
```bash
npm update
npm audit
npm audit fix
```

### Database Maintenance
- Monitor collection sizes
- Archive old data
- Optimize indexes

### SSL Certificate Renewal
- Setup auto-renewal with Let's Encrypt
- Monitor expiration dates

---

**Last Updated**: February 2026
**Maintainer**: Inventory Management Team

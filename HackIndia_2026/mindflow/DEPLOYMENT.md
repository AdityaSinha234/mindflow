# Deployment Guide - Mindflow OS

## Pre-Deployment Checklist

### 1. Environment Setup ✓
- [ ] Copy `.env.example` to `.env.local`
- [ ] Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Verify credentials are from Supabase production project

### 2. Database Setup ✓
- [ ] Run SQL schema from `supabase/schema.sql` in Supabase SQL Editor
- [ ] Verify all tables created: `users`, `workouts`, `diet_logs`, `ghost_operatives`
- [ ] Verify RLS policies are enabled on all tables
- [ ] Test user auth isolation (RLS working)

### 3. Code Quality ✓
- [ ] Run `npm run build` successfully
- [ ] Run `npm run lint` with no errors
- [ ] All TypeScript types properly defined
- [ ] No console errors in dev mode

### 4. Feature Verification ✓
- [ ] Auth flow works (login → onboarding → hud)
- [ ] Workout logging saves to database
- [ ] Diet intake logs saves to database
- [ ] Analytics reads from workouts table
- [ ] Leaderboard displays users and ghost operatives
- [ ] Profile updates reflect in database

---

## Deployment Options

### Option 1: Vercel (Recommended ⭐)

#### Setup
```bash
# Install Vercel CLI
npm i -g vercel

# Login and deploy
vercel login
vercel

# Configure environment in Vercel dashboard
```

#### Vercel Dashboard Config
1. Go to Project Settings → Environment Variables
2. Add:
   ```
   NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   NODE_ENV=production
   ```
3. Deploy branch: `main` or `production`

#### Performance Optimization (Vercel)
- Automatic code splitting
- Edge functions for API routes
- CDN distribution
- Automatic HTTPS
- Image optimization included

---

### Option 2: Docker (Self-Hosted)

#### Dockerfile
```dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:18-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["npm", "start"]
```

#### Deploy with Docker
```bash
# Build image
docker build -t mindflow-os:latest .

# Run container with environment variables
docker run -d \
  -e NEXT_PUBLIC_SUPABASE_URL=<url> \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=<key> \
  -e NODE_ENV=production \
  -p 3000:3000 \
  mindflow-os:latest

# Or with docker-compose
docker-compose up -d
```

#### docker-compose.yml
```yaml
version: '3.8'
services:
  mindflow:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      NEXT_PUBLIC_SUPABASE_URL: ${SUPABASE_URL}
      NEXT_PUBLIC_SUPABASE_ANON_KEY: ${SUPABASE_KEY}
    restart: unless-stopped
```

---

### Option 3: AWS (EC2 + CloudFront)

#### Setup
```bash
# SSH into EC2 instance
ssh -i your-key.pem ubuntu@your-instance-ip

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone <your-repo-url>
cd mindflow
npm install
npm run build

# Install PM2 for process management
sudo npm install -g pm2
pm2 start npm --name "mindflow" -- start
pm2 save
pm2 startup
```

#### Environment Variables (EC2)
```bash
# Create .env.local on server
sudo tee /app/mindflow/.env.local > /dev/null <<EOF
NEXT_PUBLIC_SUPABASE_URL=<url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<key>
NODE_ENV=production
EOF
```

#### CloudFront Setup (CDN)
1. Create CloudFront distribution
2. Point to EC2 instance
3. Enable caching for static assets (`.next/static`)
4. Set TTL: 1 year for immutable files

---

### Option 4: Railway/Render (Serverless)

#### Railway
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and initialize
railway login
railway init

# Deploy
railway up
```

#### Render
1. Push code to GitHub
2. Go to render.com dashboard
3. Create new Web Service
4. Select GitHub repository
5. Set environment variables
6. Deploy

---

## Performance Optimization

### Build Size
```bash
# Check bundle size
npm run build

# Results in .next/static with optimized chunks
```

### Runtime Performance
- SSR disabled for client-only pages (`"use client"` directive)
- Image optimization with next/image
- Font subsetting (Google Fonts)
- CSS minimization (Tailwind)
- Tree-shaking of unused code

### Database Performance
- Indexes on `user_id` and `created_at` for fast queries
- Supabase auto-scaling with PostgreSQL
- RLS policies for secure data isolation

### Caching Strategy
- Static pages (landing, login)
- ISR for leaderboard (revalidate every 60s)
- Client-side caching for user data

---

## Security Checklist

### Environment & Secrets
- [ ] Never commit `.env.local`
- [ ] Use environment-specific credentials
- [ ] Rotate Supabase anon keys periodically
- [ ] Enable 2FA on deployment platform

### HTTPS & Headers
- [ ] Enable HTTPS (automatic on Vercel)
- [ ] Security headers in next.config.ts
- [ ] CSP headers configured
- [ ] CORS properly scoped

### Database Security
- [ ] RLS enabled on all tables
- [ ] User data isolation verified
- [ ] Audit logging enabled (Supabase)
- [ ] Daily backups configured

### Application Security
- [ ] Input validation on forms
- [ ] SQL injection prevention (Supabase parameterized)
- [ ] XSS protection (React escaping)
- [ ] CSRF tokens (Next.js middleware)

---

## Monitoring & Logs

### Vercel Analytics
```bash
# Automatic with Vercel
# Dashboard shows: response time, CPU, memory
```

### Supabase Monitoring
- Go to Dashboard → SQL Editor
- Run: `SELECT * FROM auth.audit_log_entries;`
- Monitor database usage in Settings

### Error Tracking
```bash
# Log errors to external service (optional)
# Add: Sentry, LogRocket, or Datadog
```

---

## Rollback Plan

### Quick Rollback on Vercel
```bash
# Go to Deployments tab, click previous deployment "Promote"
```

### Database Rollback
```sql
-- Supabase backup restore
-- Settings → Backups → Restore
```

---

## Post-Deployment

### Smoke Tests
1. Login with test account
2. Complete onboarding
3. Log a workout entry
4. Log diet entry
5. Check analytics loads
6. View leaderboard

### Performance Baseline
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- Cumulative Layout Shift (CLS): < 0.1

### Monitoring Setup
- Email alerts on deployment
- Daily uptime checks
- Error rate monitoring

---

## Troubleshooting

### Build Fails
```bash
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

### Environment Variables Not Loading
```bash
# Verify in deployment platform settings
# Production env must match exactly
echo $NEXT_PUBLIC_SUPABASE_URL
```

### Database Connection Issues
```bash
# Check Supabase status: https://status.supabase.com
# Verify RLS policies aren't blocking queries
# Check user authentication token validity
```

### Performance Degradation
```bash
# Check database query times
# Monitor concurrent users
# Scale Supabase if needed
```

---

## Support & Debugging

### Useful Commands
```bash
# Local build verification
npm run build
npm run lint
npm audit

# Check environment
node -e "console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)"

# Test Supabase connection
npx supabase status
```

### Resources
- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Supabase Docs](https://supabase.io/docs)
- [Vercel Docs](https://vercel.com/docs)

---

**Status**: Production Ready | **Last Updated**: March 2026 | **Version**: 1.0.0

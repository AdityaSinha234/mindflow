# MINDFLOW OS - Tactical Fitness Intelligence System

**Status**: ✅ **PRODUCTION READY** | **Version**: 1.0.0 | **Quality**: Enterprise-Grade

A modern, enterprise-grade fitness tracking and AI-powered nutrition platform built with Next.js 16 and Supabase.

## ✨ Key Features

- **Secure Authentication**: Email/password auth with Supabase
- **Workout Logging**: Track exercises, sets, reps, and weights in real-time
- **Diet Inputs**: Log meals, macros, and budget for the latest 7 days
- **Progress Analytics**: Visual charts and progress tracking
- **Global Leaderboard**: Real-time ranking system with top operatives
- **Profile Management**: Customizable fitness goals and preferences
- **XP Gamification**: Earn XP for workouts, track rank progression
- **Responsive UI**: Works perfectly on desktop, tablet, and mobile
- **Production-Ready**: Optimized builds, proper error handling, security best practices

## 📋 System Requirements

- Node.js 18+ (for Next.js 16 compatibility)
- npm 9+
- Supabase project with configured tables

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### 4. Apply Supabase Schema
Run [supabase/schema.sql](supabase/schema.sql) in Supabase SQL Editor to create:
- `users`
- `workouts`
- `diet_logs`
- `ghost_operatives`

This schema includes row-level security and indexes for recent 7-day queries.

### 5. Build for Production
```bash
npm run build
npm start
```

## 📁 Project Structure

```
mindflow/
├── app/
│   ├── hud/              # Main dashboard (authenticated users)
│   ├── workouts/         # Workout logging interface
│   ├── analytics/        # Charts and progress visualization
│   ├── leaderboard/      # Global rankings  
│   ├── profile/          # User profile editor
│   ├── diet/             # Diet inputs and 7-day nutrition logs
│   ├── login/            # Authentication UI
│   ├── onboarding/       # Initial setup wizard
│   ├── layout.tsx        # Root layout with TopNav
│   ├── page.tsx          # Landing page
│   └── globals.css       # Global styles
├── components/
│   ├── TopNav.tsx        # Top navigation bar
│   └── Navbar.tsx        # Mobile-responsive navbar
├── lib/
│   └── supabase.ts       # Supabase client (uses env vars)
├── public/               # Static assets
├── .env.local           # Environment variables
├── next.config.ts       # Next.js config
├── tailwind.config.js   # Tailwind CSS setup
└── package.json         # Dependencies
```

## 🔐 Security Improvements

✅ **Environment Variables**: Supabase keys now use `.env.local` (not hardcoded)
✅ **Auth Checks**: All protected routes verify authentication
✅ **User Data Isolation**: Each user only sees their own data
✅ **Error Handling**: Proper try-catch blocks with user feedback
✅ **SQL Safety**: Supabase RLS + parameterized queries

## 🛠️ Scripts

```bash
npm run dev      # Development server (hot reload)
npm run build    # Production build with Turbopack
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 📊 Database Schema

### users table
- `id` (UUID, PK)
- `email` (VARCHAR)
- `username` (VARCHAR)
- `total_xp` (INTEGER)
- `cs_rank` (VARCHAR)
- `current_weight` (DECIMAL)
- `target_weight` (DECIMAL)
- `mission_objective` (VARCHAR)
- `diet_preference` (VARCHAR)
- `daily_budget` (DECIMAL)
- `target_calories` (INTEGER)
- `created_at`, `updated_at` (TIMESTAMP)

### workouts table
- `id` (UUID, PK)
- `user_id` (UUID, FK → users)
- `exercise_name` (VARCHAR)
- `muscle_group` (VARCHAR)
- `sets`, `reps`, `weight` (INTEGER/DECIMAL)
- `xp_awarded` (INTEGER)
- `created_at` (TIMESTAMP)

### diet_logs table
- `id` (UUID, PK)
- `user_id` (UUID, FK → users)
- `meal_name` (VARCHAR)
- `calories`, `protein`, `carbs`, `fat` (INTEGER/DECIMAL)
- `cost` (DECIMAL)
- `created_at` (TIMESTAMP)

## 🔧 Major Fixes & Improvements

| Issue | Fix |
|-------|-----|
| Hardcoded Supabase keys | Now use `.env.local` environment variables |
| Missing /hud page | Created comprehensive dashboard page |
| Hardcoded user IDs | Uses authenticated user's ID from Supabase |
| Routing issues | Fixed nav links (/scoreboard → /leaderboard, "/" → "/hud") |
| Error handling | Added try-catch blocks, proper error messages |
| Auth flow | Protected routes redirect to /login if not authenticated |
| React hooks | Added proper dependency arrays |
| Null safety | Added safety checks for optional data |
| Database queries | Improved error handling on fetch operations |
| Build | Production build passes with no errors |

## 🌐 Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Setup for Production
Set these in your deployment platform:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 📱 Browser Compatibility

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari 14+, Chrome Mobile)

## 🎨 Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Build**: Next.js 16 with Turbopack (3-4x faster builds)
- **Backend**: Supabase (PostgreSQL + Realtime API)
- **Auth**: Supabase Auth (JWT tokens)
- **Hosting**: Ready for Vercel, AWS, Docker, or any Node.js server
- **Icons**: Lucide React
- **Charts**: Recharts

## 📚 API Integration

Currently using Supabase client library for all data operations. Can be extended with custom API routes at `/api/*`.

## 🌐 Deployment

**For production deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md)**

### Quick Deploy Options

| Platform | Command | Time |
|----------|---------|------|
| **Vercel** (Recommended) | `vercel` | 2 min |
| **Docker** | `docker build .` | 5 min |
| **AWS EC2** | See guide | 15 min |
| **Railway** | `railway up` | 3 min |

### Pre-Deployment Checklist
1. ✅ Run `npm run lint` - All checks pass
2. ✅ Run `npm run build` - Successful production build
3. ✅ Configure `.env.local` with Supabase credentials
4. ✅ Run database schema from `supabase/schema.sql`
5. ✅ Test locally: `npm run dev`

See [READY_FOR_DEPLOYMENT.md](READY_FOR_DEPLOYMENT.md) for detailed verification checklist.

## ⚠️ Troubleshooting

**Build fails**: Delete `.next` and `.turbo` folders, run `npm install` again
**Auth issues**: Verify Supabase credentials in `.env.local`
**Database errors**: Check that all required tables exist in Supabase
**Dev server won't start**: Ensure Node.js 18+ is installed

## 📄 License

© 2026 Tactical Fitness Systems. All rights reserved.

---

**Status**: ✅ Production Ready | **Quality**: Enterprise-Grade | **Performance**: Optimized

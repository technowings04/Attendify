# Attendify - Attendance & Payroll Management System

A full-stack attendance management and payroll calculation system built with Next.js, Drizzle ORM, and PostgreSQL.

![Attendify](https://img.shields.io/badge/Next.js-16-black) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## Features

- 🔐 **Authentication** - Secure JWT-based login
- 📊 **Dashboard** - Real-time analytics and insights
- 👥 **Employee Management** - Full CRUD with search & filters
- ⏰ **Attendance Tracking** - Daily check-in/out with overtime
- 📅 **Leave Management** - Request/approve/reject workflow
- 💰 **Payroll Calculation** - Auto-calculate with tax & deductions
- 🏢 **Departments** - Organize your team
- 🎄 **Holidays** - Manage public holidays

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: JWT with HTTP-only cookies
- **Icons**: Lucide React

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or Supabase)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd attendify

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL

# Push database schema
npx drizzle-kit push

# Run development server
npm run dev
```

### Demo Credentials
- **Admin**: admin@attendify.com / admin123
- **Manager**: manager@attendify.com / admin123

## Deployment

See deployment instructions below for Vercel or Railway.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret for JWT signing | No (auto-generated) |

## License

MIT

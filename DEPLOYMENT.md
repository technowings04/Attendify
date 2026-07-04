# Deployment Guide - Attendify

## Your Supabase Connection String

```
postgresql://postgres.hyntrnnehsjxtzaijlok:$riNi#0317@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

> ⚠️ **Note**: Special characters in password need URL encoding:
> - `$` → `%24`
> - `#` → `%23`

**URL-Encoded version (use this):**
```
postgresql://postgres.hyntrnnehsjxtzaijlok:%24riNi%230317@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

---

## Option A: Deploy to Vercel (Recommended)

### Step 1: Push Code to GitHub

1. Create a new GitHub repository
2. Push your code:
```bash
git init
git add .
git commit -m "Initial commit - Attendify"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/attendify.git
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"**
3. Import your `attendify` repository
4. Configure Environment Variables:
   - Click **"Environment Variables"**
   - Add:
     | Name | Value |
     |------|-------|
     | `DATABASE_URL` | `postgresql://postgres.hyntrnnehsjxtzaijlok:%24riNi%230317@aws-0-ap-south-1.pooler.supabase.com:5432/postgres` |
     | `JWT_SECRET` | `your-random-secret-key-here` |

5. Click **"Deploy"**

### Step 3: Push Database Schema

After deployment, run locally:
```bash
# Install dependencies
npm install

# Set the production DATABASE_URL
export DATABASE_URL="postgresql://postgres.hyntrnnehsjxtzaijlok:%24riNi%230317@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"

# Push schema to Supabase
npx drizzle-kit push

# Seed with demo data
node scripts/seed.mjs
```

### Step 4: Access Your App

Your app will be live at: `https://your-project.vercel.app`

**Login with:**
- Email: `admin@attendify.com`
- Password: `admin123`

---

## Option B: Deploy to Railway

### Step 1: Push Code to GitHub
(Same as Vercel Step 1)

### Step 2: Deploy on Railway

1. Go to [railway.app](https://railway.app) and sign in with GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your `attendify` repository
4. Railway will auto-detect Next.js

### Step 3: Add Environment Variables

1. Click on your service
2. Go to **"Variables"** tab
3. Add:
   ```
   DATABASE_URL=postgresql://postgres.hyntrnnehsjxtzaijlok:%24riNi%230317@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
   JWT_SECRET=your-random-secret-key-here
   ```

### Step 4: Configure Build Settings

Railway should auto-detect, but verify:
- **Build Command**: `npm run build`
- **Start Command**: `npm run start`

### Step 5: Push Schema & Seed

Same as Vercel Step 3 - run locally:
```bash
export DATABASE_URL="postgresql://postgres.hyntrnnehsjxtzaijlok:%24riNi%230317@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"
npx drizzle-kit push
node scripts/seed.mjs
```

### Step 6: Generate Domain

1. Go to **Settings** → **Networking**
2. Click **"Generate Domain"**
3. Your app is live!

---

## Post-Deployment Checklist

- [ ] Schema pushed to Supabase (`npx drizzle-kit push`)
- [ ] Database seeded with demo data (`node scripts/seed.mjs`)
- [ ] Can login with admin@attendify.com / admin123
- [ ] Dashboard loads with data
- [ ] Can add/edit employees
- [ ] Attendance tracking works
- [ ] Payroll calculation works

---

## Troubleshooting

### "Connection refused" or timeout errors
- Verify the DATABASE_URL is correctly URL-encoded
- Check Supabase project is active (not paused)
- Ensure you're using the **Pooler** URL (port 5432 or 6543)

### "Relation does not exist" errors
- Run `npx drizzle-kit push` to create tables

### "Invalid credentials" on login
- Run `node scripts/seed.mjs` to create admin user

### Supabase project paused?
- Go to Supabase Dashboard → Project Settings → Resume project

---

## Custom Domain (Optional)

### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as shown

### Railway
1. Go to Settings → Networking → Custom Domain
2. Add your domain
3. Update DNS records as shown

---

## Support

If you encounter issues, check:
1. Vercel/Railway deployment logs
2. Supabase database logs
3. Browser console for API errors

Happy deploying! 🚀

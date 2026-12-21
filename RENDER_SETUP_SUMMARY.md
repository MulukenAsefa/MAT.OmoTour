# Render Deployment - Quick Start

Your Gamo Tourism project is now ready to deploy to Render! 🚀

## What Was Set Up

✅ **render.yaml** - Updated with:
  - Web service configuration
  - PostgreSQL database provisioning
  - Build and start commands
  - Health check endpoint
  - Environment variables
  - Automatic database initialization

✅ **server/.env.example** - Template for environment variables

✅ **DEPLOYMENT.md** - Complete deployment guide

✅ **DEPLOY_CHECKLIST.md** - Step-by-step checklist

✅ **.gitignore** - Updated to include markdown files

## Quick Deploy Steps

### 1. Commit and Push

```bash
git add .
git commit -m "Configure Render deployment"
git push origin main
```

### 2. Deploy on Render

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Blueprint"**
3. Connect your Git repository
4. Click **"Apply"** to create services

### 3. Set DATABASE_URL

After the database is created:
1. Copy the **Internal Database URL** from the database page
2. Go to your web service → **Environment** tab
3. Set `DATABASE_URL` to the internal database URL

### 4. Set CLIENT_ORIGIN

After first deployment:
1. Copy your app URL (e.g., `https://gamo-tourism.onrender.com`)
2. Update `CLIENT_ORIGIN` environment variable
3. Click **"Save Changes"** (this will trigger a redeploy)

### 5. Create Admin User

In Render Dashboard → Your Service → **Shell**:
```bash
npm run admin:create -w server
```

## Important Files

- **render.yaml** - Render infrastructure configuration
- **DEPLOYMENT.md** - Full deployment guide with troubleshooting
- **DEPLOY_CHECKLIST.md** - Deployment checklist
- **server/.env.example** - Environment variables template

## Your App Structure

```
Gamo Tourism (Monorepo)
├── client/          # React + Vite frontend
├── server/          # Express + PostgreSQL backend
├── database/        # SQL schema and seed data
└── render.yaml      # Render deployment config
```

## Deployment Architecture

```
┌─────────────────────────────────────┐
│   Render Web Service (Free Tier)   │
│                                     │
│  ┌──────────────┐  ┌─────────────┐ │
│  │   Express    │  │   React     │ │
│  │   Server     │  │   (Static)  │ │
│  │  Port 10000  │  │   /dist     │ │
│  └──────┬───────┘  └─────────────┘ │
│         │                           │
└─────────┼───────────────────────────┘
          │
          │ DATABASE_URL
          │
          ▼
┌─────────────────────────────────────┐
│  PostgreSQL Database (Free Tier)    │
│         gamo-tourism-db             │
└─────────────────────────────────────┘
```

## Expected Build Time

- **Initial Deploy**: 5-10 minutes
- **Subsequent Deploys**: 3-5 minutes

## Post-Deployment Testing

Test these endpoints/features:
- ✅ Health: `https://your-app.onrender.com/api/health`
- ✅ Home page: `https://your-app.onrender.com/`
- ✅ User registration
- ✅ User login
- ✅ View destinations
- ✅ View packages
- ✅ Create booking
- ✅ Admin dashboard

## Common Issues & Solutions

### "Database is not ready" Error
- **Cause**: DATABASE_URL not set or incorrect
- **Fix**: Set the internal database URL in environment variables

### CORS Errors
- **Cause**: CLIENT_ORIGIN not matching your app URL
- **Fix**: Update CLIENT_ORIGIN to match exactly (with https://)

### Session/Cookie Issues
- **Cause**: SESSION_SECRET too short or not set
- **Fix**: Render auto-generates this, but verify it exists

### Uploaded Images Disappear
- **Cause**: Ephemeral filesystem on Render's free tier
- **Solution**: Use cloud storage (AWS S3, Cloudinary, etc.)

## Free Tier Limits

| Feature | Limit |
|---------|-------|
| **Uptime** | Spins down after 15 min inactivity |
| **Cold Start** | 30-60 seconds |
| **Database Storage** | 1 GB |
| **Database Lifespan** | 90 days |
| **Builds** | 500 hrs/month |

## Need Help?

- 📖 **Full Guide**: Read `DEPLOYMENT.md`
- ✅ **Checklist**: Follow `DEPLOY_CHECKLIST.md`
- 🌐 **Render Docs**: https://render.com/docs
- 💬 **Render Community**: https://community.render.com

---

**Ready to deploy?** Run the commands above and follow the steps! 🎉

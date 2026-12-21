# Fix Your Render Deployment

Your deployment failed with "Build not found". Here's how to fix it:

## ✅ What I Fixed

1. **Synced service names**: Updated `render.yaml` to use "omo-tour" (matching your existing Blueprint)
2. **Pushed latest changes**: All configuration is now on GitHub
3. **Updated database name**: Changed to "omo-tour-db" for consistency

## 🔧 Steps to Redeploy

### Option 1: Manual Sync (Recommended)

1. Go to your Render Dashboard: https://dashboard.render.com
2. Click on **"Blueprints"** → **"omo-tour"**
3. Click **"Manual sync"** button (top right)
4. Wait for the sync to complete (this should trigger a new deploy)

### Option 2: Delete and Recreate Blueprint

If manual sync doesn't work:

1. **Delete the existing Blueprint**:
   - Go to Render Dashboard → Blueprints → omo-tour
   - Click **"Settings"** tab
   - Scroll down and click **"Delete Blueprint"**
   - Confirm deletion

2. **Create new Blueprint**:
   - Click **"New +"** → **"Blueprint"**
   - Connect to: `MulukenAsefa/MAT.OmoTour`
   - Branch: `main`
   - Render will detect `render.yaml`
   - Click **"Apply"**

3. **Wait for deployment** (5-10 minutes)

## 📋 After Successful Deployment

### 1. Set DATABASE_URL

The Blueprint will create:
- Web Service: `omo-tour`
- Database: `omo-tour-db`

**To connect them:**

1. Go to **"omo-tour-db"** (the database)
2. Scroll to **"Connections"** section
3. Copy the **"Internal Database URL"**
4. Go to **"omo-tour"** (the web service)
5. Click **"Environment"** tab
6. Find `DATABASE_URL` → Click edit
7. Paste the internal database URL
8. Click **"Save Changes"**

This will trigger a redeploy.

### 2. Set CLIENT_ORIGIN

After the service is running:

1. Copy your app URL (e.g., `https://omo-tour.onrender.com`)
2. In **"Environment"** tab:
   - Find `CLIENT_ORIGIN`
   - Click edit → Paste your app URL
   - Click **"Save Changes"**

Another redeploy will happen.

### 3. Create Admin User

1. Click **"Shell"** in the left sidebar
2. Run:
   ```bash
   npm run admin:create -w server
   ```
3. Follow the prompts to create your admin account

## 🔍 What to Check

### In Build Logs:
Look for:
- ✅ `npm ci` completes successfully
- ✅ `npm run build` builds React app
- ✅ Client build found in `client/dist`
- ✅ Database initialization runs

### Common Issues:

**"Module not found" errors**:
- Usually fixed by manual sync (Render will reinstall dependencies)

**Database connection errors**:
- Check `DATABASE_URL` is set
- Use **Internal Database URL**, not external
- Verify `DATABASE_SSL=true`

**CORS errors**:
- Set `CLIENT_ORIGIN` to your app URL
- Include `https://` and no trailing slash

## 📊 Expected Build Output

Your build should show:
```
Running build command 'npm ci && npm run build'...
✓ Dependencies installed
✓ Building React app with Vite
✓ 1623 modules transformed
✓ Build complete: client/dist/

Running initialDeployHook 'npm run db:setup -w server'...
✓ PostgreSQL schema and starter catalog are ready

Starting service with 'npm start'...
✓ Omo Tour listening on port 10000
```

## 🆘 Still Having Issues?

### Check These:

1. **Repository branch**: Ensure you're deploying from `main` branch
2. **Build command**: Should be `npm ci && npm run build`
3. **Start command**: Should be `npm start`
4. **Port**: Service should use `PORT` environment variable (set to 10000)

### View Full Logs:

1. Go to **"omo-tour"** web service
2. Click **"Logs"** tab
3. Look for specific error messages
4. Share the error here if you need help

## ✨ Next Steps After Success

1. Test health endpoint: `https://omo-tour.onrender.com/api/health`
2. Visit your site: `https://omo-tour.onrender.com`
3. Create admin user via Shell
4. Login and add content

---

**Current Status**: Changes pushed to GitHub ✅  
**Next Action**: Trigger manual sync in Render Dashboard

Good luck! 🚀

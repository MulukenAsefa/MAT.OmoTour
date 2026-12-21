# Build Fix v2 - Vite Not Found Issue

## The Problem

The build failed with:
```
sh: 1: vite: not found
```

**Why?**
- `npm ci` only installs **production dependencies** by default
- Vite is in **devDependencies** (which is correct for a build tool)
- Render needs devDependencies to build the app

## The Fix

Changed build command in `render.yaml`:

**Before:**
```yaml
buildCommand: npm ci && npm run build
```

**After:**
```yaml
buildCommand: npm ci --include=dev && npm run build
```

The `--include=dev` flag ensures devDependencies are installed during build time.

## What This Means

✅ **npm ci** - Fast, clean install (better than npm install)  
✅ **--include=dev** - Installs devDependencies (Vite, TypeScript, etc.)  
✅ **npm run build** - Builds the React app with Vite  

## Current Status

✅ Fix pushed to GitHub (commit: `cb2f1b4`)  
⏳ Render is auto-deploying now  
🎯 **This should work!**

## Watch the Deployment

Go to: https://dashboard.render.com → `omo-tour` → **Logs**

**Look for:**
```
==> Running build command 'npm ci --include=dev && npm run build'...
✓ added 1623 packages (includes devDependencies)
✓ Building React app with Vite
✓ 1623 modules transformed
✓ built in ~3s
Running initialDeployHook 'npm run db:setup -w server'...
✓ PostgreSQL schema and starter catalog are ready
Starting service with 'npm start'...
✓ Omo Tour listening on port 10000
==> Your service is live 🎉
```

**Expected time:** 5-10 minutes

## After Success

1. **Visit your app**: `https://omo-tour.onrender.com`
2. **Set CLIENT_ORIGIN**: Update in Environment tab
3. **Create admin user**: Follow `CREATE_ADMIN_NO_SHELL.md`

---

**This deployment should succeed!** 🚀

The key difference:
- ❌ Before: Only production deps → Vite not found
- ✅ Now: All deps including dev → Vite available → Build succeeds

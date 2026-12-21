# Deploy Omo Tour with Neon Database

Since Render free tier only allows one PostgreSQL database (which you're using for your Condominium project), we'll use **Neon** - a free PostgreSQL provider that's actually better!

## Why Neon?

| Feature | Render Free DB | Neon Free |
|---------|---------------|-----------|
| Storage | 1 GB | 10 GB |
| Expiration | 90 days | Never |
| Databases per account | 1 | Unlimited projects |
| Performance | Good | Excellent |
| Auto-scaling | No | Yes |

## Step 1: Create Neon Database (3 minutes)

1. **Go to**: https://neon.tech
2. **Sign up** with GitHub/Google/Email
3. **Create a project**:
   - Project name: `omo-tour`
   - Region: Choose closest to Frankfurt (e.g., Europe)
   - PostgreSQL version: 16 (default is fine)
   - Click **"Create Project"**

4. **Copy the connection string**:
   - You'll see a connection string immediately
   - It looks like:
     ```
     postgresql://username:password@ep-xxx-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
     ```
   - **Click "Copy"** or save it somewhere

## Step 2: Set Up Render Service (2 minutes)

### If using Blueprint:

1. **Go to Render Dashboard**: https://dashboard.render.com
2. **Go to `omo-tour`** service
3. **Click "Environment"** tab
4. **Find or add `DATABASE_URL`**:
   - Click **"Edit"** (or "Add Environment Variable")
   - Key: `DATABASE_URL`
   - Value: (paste your Neon connection string)
   - Click **"Save Changes"**

5. **Verify other environment variables**:
   ```
   NODE_ENV = production
   PORT = 10000
   SESSION_SECRET = (should be auto-generated)
   DATABASE_SSL = true
   CLIENT_ORIGIN = (leave empty for now)
   ```

6. **Save** - this will trigger a redeploy

### If setting up manually:

Follow the manual setup in `RENDER_MANUAL_SETUP.md`, but use the Neon connection string as `DATABASE_URL`.

## Step 3: Wait for Deployment (5-10 minutes)

Watch the logs:
1. Go to **"Logs"** tab
2. You should see:
   - Installing dependencies ✅
   - Building React app ✅
   - Running database setup ✅
   - Server starting ✅

## Step 4: Set CLIENT_ORIGIN (1 minute)

After deployment succeeds:

1. Copy your app URL: `https://omo-tour.onrender.com`
2. Go to **"Environment"** tab
3. Update `CLIENT_ORIGIN`:
   - Value: `https://omo-tour.onrender.com` (no trailing slash)
4. **Save Changes** (triggers redeploy)

## Step 5: Create Admin User (1 minute)

1. Go to **"Shell"** tab in Render
2. Wait for shell to connect
3. Run:
   ```bash
   npm run admin:create -w server
   ```
4. Follow prompts:
   - Admin name
   - Admin email  
   - Admin password (min 10 characters)

## Step 6: Test Your App! 🎉

Visit: `https://omo-tour.onrender.com`

Test these:
- ✅ Home page loads
- ✅ `/api/health` returns OK with database connected
- ✅ User registration works
- ✅ User login works
- ✅ Admin login works
- ✅ View destinations
- ✅ Create bookings

---

## Troubleshooting

### "Database is not ready" Error

**Check the connection string:**
- Must include `?sslmode=require` at the end
- Or keep `DATABASE_SSL=true` in Render

**Example correct Neon URL:**
```
postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
```

### Connection Timeout

**If Neon is in a different region:**
- Try changing Neon region to Europe
- Or change Render region to match Neon

### Tables Not Created

**Run database setup manually:**
1. Go to Shell tab
2. Run: `npm run db:setup -w server`

---

## Neon Dashboard Tips

### View Your Database:
1. Go to https://console.neon.tech
2. Click on your `omo-tour` project
3. Use the **SQL Editor** to run queries
4. View tables, data, and logs

### Connection Details:
- **Database name**: `neondb` (default)
- **Username**: Shown in connection string
- **Password**: Shown in connection string
- **Host**: `ep-xxxx.region.aws.neon.tech`

### Auto-pause:
- Neon automatically pauses after 5 minutes of inactivity
- Wakes up instantly on first query
- This is free and saves resources!

---

## Alternative: Supabase

If you prefer Supabase instead:

1. Go to https://supabase.com
2. Create new project: `omo-tour`
3. Go to **Settings** → **Database**
4. Copy **Connection string** (use "Connection pooling" mode)
5. Use it as `DATABASE_URL` in Render
6. Set `DATABASE_SSL=true`

**Note:** Supabase gives 500MB free (vs Neon's 10GB)

---

## Summary

✅ **Neon database created** (10GB free, never expires)  
✅ **Connected to Render service**  
✅ **Database schema initialized**  
✅ **Admin user created**  
✅ **App deployed and working**

**Your app**: https://omo-tour.onrender.com  
**Neon Console**: https://console.neon.tech

---

**This setup is actually better than using Render's database!** 🚀

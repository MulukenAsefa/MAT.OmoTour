# Use Your Existing Render Database

Since Render free tier only allows one PostgreSQL database, let's use what you already have!

## Step 1: Find Your Existing Database

1. Go to Render Dashboard: https://dashboard.render.com
2. Look at the left sidebar or main page for **PostgreSQL** databases
3. You should see one database listed

**Common names:**
- `omo-tour-db`
- `gamo-tourism-db`
- Or something similar you created before

## Step 2: Get the Database Connection String

1. **Click on your database**
2. Scroll down to **"Connections"** section
3. Find **"Internal Database URL"**
4. Click **"Copy"** (or manually copy it)

The URL looks like:
```
postgresql://username:password@hostname.postgres.render.com/database_name
```

## Step 3: Connect It to Your Web Service

### If using Blueprint (current setup):

The Blueprint will try to create a database but fail. We need to:

1. **Go to `omo-tour` web service**
2. Click **"Environment"** in left sidebar
3. Find the `DATABASE_URL` variable
4. Click **Edit**
5. **Paste** your Internal Database URL
6. Click **"Save Changes"**

This triggers a redeploy.

### Remove Blueprint Database Creation:

Since you can't create another database, let's update the render.yaml:

**Edit `render.yaml` and remove the databases section**, or I can do it for you.

## Step 4: Initialize the Database (if needed)

If your existing database is empty or from an old project:

1. After deployment succeeds, go to **Shell** tab
2. Run:
   ```bash
   npm run db:setup -w server
   ```
3. This will create all the tables and seed data

## Step 5: Verify Everything Works

1. **Check health**: `https://omo-tour.onrender.com/api/health`
   - Should return: `{"status":"ok","database":"connected"}`

2. **Create admin user**:
   - In Shell tab:
     ```bash
     npm run admin:create -w server
     ```

3. **Test the app**: Visit `https://omo-tour.onrender.com`

---

## Alternative: Use External Free Database

If your existing Render database is being used by another project, use an external database:

### Option A: Neon (Recommended)

1. Go to https://neon.tech
2. Sign up (free)
3. Create a new project
4. Copy the connection string
5. Add it as `DATABASE_URL` in Render
6. Set `DATABASE_SSL=true`

**Benefits:**
- 10GB storage (vs Render's 1GB)
- Doesn't expire after 90 days
- Very fast and reliable

### Option B: Supabase

1. Go to https://supabase.com
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string (use "Connection Pooling" URL)
5. Add it as `DATABASE_URL` in Render
6. Set `DATABASE_SSL=true`

---

## Updated render.yaml (Without Database)

If you're using an existing or external database, your `render.yaml` should NOT create a database:

```yaml
services:
  - type: web
    name: omo-tour
    runtime: node
    plan: free
    region: frankfurt
    buildCommand: npm ci && npm run build
    startCommand: npm start
    healthCheckPath: /api/health
    initialDeployHook: npm run db:setup -w server
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: "10000"
      - key: SESSION_SECRET
        generateValue: true
      - key: DATABASE_URL
        sync: false
      - key: DATABASE_SSL
        value: "true"
      - key: CLIENT_ORIGIN
        value: ""

# No databases section - we're using an existing one!
```

---

## Quick Decision Guide

### Scenario 1: "I have an old Render database I'm not using"
→ **Use it!** Follow Steps 1-5 above.

### Scenario 2: "My Render database is used by another project"
→ **Use Neon or Supabase** (external free database)

### Scenario 3: "I don't know what database I have"
→ **Check Render Dashboard** → Look for PostgreSQL databases

---

## Need Help?

Tell me:
1. Do you see a PostgreSQL database in your Render Dashboard?
2. What's it called?
3. Is it being used by another project?

I can help you decide the best approach!

---

**Once you have the DATABASE_URL, we're 90% done!** 🚀

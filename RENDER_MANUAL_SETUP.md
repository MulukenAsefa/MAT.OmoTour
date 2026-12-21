# Manual Render Setup (Without Blueprint)

Your Blueprint deployment is failing. Let's set it up manually instead - it's actually simpler!

## Step 1: Delete the Current Setup

1. Go to Render Dashboard
2. Navigate to **"omo-tour"** web service
3. Click **"Settings"** (bottom of left sidebar)
4. Scroll to the bottom
5. Click **"Delete Web Service"**
6. Confirm deletion

Also delete the Blueprint if it exists:
- Dashboard → Blueprints → omo-tour → Settings → Delete Blueprint

## Step 2: Create PostgreSQL Database

1. Click **"New +"** → **"PostgreSQL"**
2. Fill in:
   - **Name**: `omo-tour-db`
   - **Database**: `omo_db`
   - **User**: `omo_user`
   - **Region**: Frankfurt
   - **Plan**: Free
3. Click **"Create Database"**
4. Wait 1-2 minutes for it to be ready
5. **Copy the "Internal Database URL"** (you'll need this in Step 3)

## Step 3: Create Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your repository:
   - Select **"Build and deploy from a Git repository"**
   - Click **"Next"**
   - Find: `MulukenAsefa/MAT.OmoTour`
   - Click **"Connect"**

3. Configure the service:

   **Basic Settings:**
   - **Name**: `omo-tour`
   - **Region**: Frankfurt
   - **Branch**: `main`
   - **Root Directory**: (leave empty)
   - **Runtime**: Node
   - **Build Command**: 
     ```
     npm ci && npm run build
     ```
   - **Start Command**: 
     ```
     npm start
     ```

4. **Plan**: Select **Free**

5. Click **"Advanced"** to add environment variables:

   Add these environment variables:

   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` |
   | `SESSION_SECRET` | (Click "Generate" button) |
   | `DATABASE_URL` | (Paste the Internal Database URL from Step 2) |
   | `DATABASE_SSL` | `true` |
   | `CLIENT_ORIGIN` | (Leave empty for now) |

6. **Important**: Scroll down to "Deploy Hook"
   - Under **"Deploy Hook Command"**:
     ```
     npm run db:setup -w server
     ```

7. Click **"Create Web Service"**

## Step 4: Wait for Deployment

The build will take 5-10 minutes. You'll see:
- Installing dependencies
- Building React app with Vite
- Running database setup
- Starting server

Watch the logs to see progress.

## Step 5: Update CLIENT_ORIGIN

After the deployment succeeds:

1. Copy your app URL (e.g., `https://omo-tour.onrender.com`)
2. Go to **"Environment"** tab
3. Add or update `CLIENT_ORIGIN` with your URL
4. Click **"Save Changes"** (this will trigger a redeploy)

## Step 6: Create Admin User

1. Go to **"Shell"** tab (in left sidebar)
2. Wait for shell to connect
3. Run:
   ```bash
   npm run admin:create -w server
   ```
4. Follow the prompts

## Step 7: Test Your App

Visit: `https://omo-tour.onrender.com`

Test:
- ✅ Home page loads
- ✅ `/api/health` returns OK
- ✅ User registration works
- ✅ User login works
- ✅ Admin login works

## Troubleshooting

### Build Fails

**Check Build Command:**
```
npm ci && npm run build
```

**Check Start Command:**
```
npm start
```

### Database Connection Error

**Check these environment variables:**
- `DATABASE_URL` → Should be the **Internal Database URL** from your PostgreSQL database
- `DATABASE_SSL` → Should be `true`

The Internal Database URL looks like:
```
postgresql://omo_user:password@xxx.postgres.render.com/omo_db
```

### CORS Errors

**Set CLIENT_ORIGIN:**
1. Environment tab
2. Update `CLIENT_ORIGIN` to your app URL
3. Example: `https://omo-tour.onrender.com` (no trailing slash)

### Session Errors

**Check SESSION_SECRET:**
- Should be at least 32 characters
- Use the "Generate" button in Render

## Why Manual Setup?

Blueprints can be finicky with:
- Repository structure
- Branch mismatches  
- Timing issues with database provisioning

Manual setup gives you full control and is often more reliable for the first deployment.

## After Everything Works

You can keep it as a manual setup, or try converting back to a Blueprint later. The manual setup works perfectly fine!

---

**Follow these steps carefully and you should have a working deployment!** 🚀

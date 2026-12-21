# Deploy to Render Right Now! ⚡

Follow these exact commands to deploy your Gamo Tourism project.

## Step 1: Commit Your Changes (1 minute)

```bash
# Check what will be committed
git status

# Add all files
git add .

# Commit with a clear message
git commit -m "Configure Render deployment with Blueprint"

# Push to your repository
git push origin main
```

> **Note**: If you don't have a remote repository yet, create one on GitHub/GitLab/Bitbucket first, then:
> ```bash
> git remote add origin <your-repo-url>
> git push -u origin main
> ```

## Step 2: Create Render Account (2 minutes)

1. Go to https://render.com
2. Click **"Get Started"**
3. Sign up with GitHub/GitLab/Bitbucket
4. Authorize Render to access your repositories

## Step 3: Deploy with Blueprint (3 minutes)

1. In Render Dashboard, click **"New +"** (top right)
2. Select **"Blueprint"**
3. Connect your repository:
   - Search for your repository
   - Click **"Connect"**
4. Render will detect `render.yaml`
5. Click **"Apply"** button

Render will now:
- ✅ Create PostgreSQL database
- ✅ Create web service
- ✅ Install dependencies
- ✅ Build React frontend
- ✅ Initialize database schema
- ✅ Start Express server

**Wait 5-10 minutes for initial deployment.**

## Step 4: Configure Database (2 minutes)

1. In Render Dashboard, click on **"gamo-tourism-db"** (the database)
2. Scroll down to **"Connections"** section
3. Copy the **"Internal Database URL"** (starts with `postgresql://`)
4. Go back to Dashboard
5. Click on **"gamo-tourism"** (the web service)
6. Click **"Environment"** in the left sidebar
7. Find `DATABASE_URL`
8. Click **"Edit"** → Paste the internal database URL → **"Save Changes"**

**This will trigger a redeploy (2-3 minutes).**

## Step 5: Set Frontend URL (1 minute)

1. After deployment completes, copy your app URL from the top of the page
   - Example: `https://gamo-tourism.onrender.com`
2. Still in **"Environment"** tab:
   - Find `CLIENT_ORIGIN`
   - Click **"Edit"** → Paste your app URL (no trailing slash) → **"Save Changes"**

**This will trigger another redeploy (2-3 minutes).**

## Step 6: Create Admin Account (1 minute)

1. In your web service page, click **"Shell"** in the left sidebar
2. Wait for shell to connect
3. Run this command:
   ```bash
   npm run admin:create -w server
   ```
4. Follow the prompts:
   - Enter admin name
   - Enter admin email
   - Enter admin password (min 10 characters)

## Step 7: Test Your App! 🎉

Visit your app URL: `https://your-app-name.onrender.com`

Test these features:
- ✅ Home page loads
- ✅ View destinations
- ✅ View packages
- ✅ Register as a visitor
- ✅ Login
- ✅ Login as admin
- ✅ Access admin dashboard

## Troubleshooting

### Build Failed
- Check the **"Logs"** tab for error messages
- Ensure all files are committed and pushed
- Verify `package.json` dependencies

### "Database not ready" Error
- Verify `DATABASE_URL` is set correctly
- Use the **Internal Database URL**, not the external one
- Ensure `DATABASE_SSL` is set to `true`

### Website Loads but API Fails
- Check that health endpoint works: `/api/health`
- Review logs for errors
- Verify environment variables are set

### CORS Errors in Browser Console
- Ensure `CLIENT_ORIGIN` matches your app URL exactly
- Include `https://` and no trailing slash
- Redeploy after changing environment variables

## What Happens on Free Tier?

✅ **Your app will spin down** after 15 minutes of no requests
✅ **First request after spin-down** takes 30-60 seconds to wake up
✅ **Uploaded files are temporary** - they disappear on restart/redeploy
✅ **Database expires** after 90 days (can be extended)

## Next Steps

1. **Add Content**: Login as admin and add destinations, packages, testimonials
2. **Test Thoroughly**: Try all features (registration, login, booking)
3. **Share the URL**: Your app is live!
4. **Monitor**: Check the logs regularly
5. **Upgrade**: Consider paid plans for production use

## Your Deployment URLs

Fill these in after deployment:

- **App URL**: _________________________________
- **Database Name**: gamo_db
- **Admin Email**: _________________________________

## Need More Help?

- 📖 **Detailed Guide**: See `DEPLOYMENT.md`
- ✅ **Full Checklist**: See `DEPLOY_CHECKLIST.md`
- 🛠 **Summary**: See `RENDER_SETUP_SUMMARY.md`

---

**You're all set! Start with Step 1 above.** 🚀

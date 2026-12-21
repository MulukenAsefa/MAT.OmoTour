# Render Deployment Checklist

Use this checklist to ensure a smooth deployment to Render.

## Pre-Deployment

- [ ] All code committed to Git
- [ ] Repository pushed to GitHub/GitLab/Bitbucket
- [ ] `.env.example` created and committed
- [ ] Database schema and seed files are in the `database/` directory
- [ ] `render.yaml` configuration is complete

## Render Setup

- [ ] Render account created at https://render.com
- [ ] Git provider connected to Render
- [ ] New Blueprint created from `render.yaml`
- [ ] PostgreSQL database provisioned

## Environment Variables

- [ ] `DATABASE_URL` set from internal database URL
- [ ] `CLIENT_ORIGIN` updated with deployed app URL (after first deploy)
- [ ] `SESSION_SECRET` auto-generated (verify it exists)
- [ ] `NODE_ENV` set to `production`
- [ ] `DATABASE_SSL` set to `true`

## Post-Deployment

- [ ] Health check passing: `/api/health`
- [ ] Website loads correctly at root URL
- [ ] Admin user created via shell: `npm run admin:create -w server`
- [ ] Test user registration
- [ ] Test user login
- [ ] Test testimonial creation (admin)
- [ ] Test booking flow

## Configuration Updates

- [ ] Update `CLIENT_ORIGIN` with final app URL and redeploy if needed
- [ ] Configure custom domain (optional, paid plans)

## Monitoring

- [ ] Check logs for any errors
- [ ] Verify database connections
- [ ] Test CORS with frontend requests
- [ ] Monitor cold start times (free tier)

## Known Limitations (Free Tier)

- ⚠️ Service spins down after 15 minutes of inactivity
- ⚠️ First request after spin-down takes 30-60 seconds
- ⚠️ Uploaded files (`server/uploads/`) are ephemeral - lost on restart
- ⚠️ Database expires after 90 days
- ⚠️ No automatic backups

## Next Steps After Deployment

1. Document your app URL
2. Test all features thoroughly
3. Create admin user and add initial content
4. Consider upgrading for production use (always-on, persistent storage)
5. Set up cloud storage (S3/Cloudinary) for testimonial photos

---

**Service URL**: _________________________

**Database URL**: _________________________

**Admin Email**: _________________________

**Deployment Date**: _________________________

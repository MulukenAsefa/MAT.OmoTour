# Create Admin User Without Shell Access

Since Shell is not available on Render's free tier, here's how to create an admin user.

## Method 1: Register + Database Update (Easiest) ⭐

### Step 1: Register a Normal User

1. Go to your app: `https://omo-tour.onrender.com`
2. Click **"Register"**
3. Fill in the form:
   - Full Name: Your Name
   - Email: your-email@example.com (remember this!)
   - Password: (choose a strong password)
4. Submit the registration

### Step 2: Upgrade to Admin in Database

1. Go to **Neon Console**: https://console.neon.tech
2. Select your `omo-tour` project
3. Click **"SQL Editor"** in the left sidebar
4. Run this query (replace with your actual email):

```sql
UPDATE users 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

5. Click **"Run"**
6. You should see: `UPDATE 1`

### Step 3: Log Out and Log Back In

1. Go back to your app
2. Log out (if logged in)
3. Log in with your email and password
4. You should now have admin access!

---

## Method 2: Direct Database Insert

If you prefer to create the admin user directly in the database:

### Step 1: Generate Password Hash

You need to generate a bcrypt hash of your password. Use this online tool:
- https://bcrypt-generator.com/
- Enter your desired password
- Use rounds: **12**
- Copy the generated hash

### Step 2: Insert Admin User

Go to Neon SQL Editor and run:

```sql
INSERT INTO users (full_name, email, password_hash, role, account_status, created_at)
VALUES (
  'Admin User',
  'admin@example.com',
  '$2a$12$YOUR_GENERATED_HASH_HERE',  -- Paste your bcrypt hash here
  'admin',
  'active',
  NOW()
);
```

Replace:
- `Admin User` with your name
- `admin@example.com` with your email
- `$2a$12$YOUR_GENERATED_HASH_HERE` with the bcrypt hash you generated

### Step 3: Log In

1. Go to your app: `https://omo-tour.onrender.com`
2. Click **"Login"**
3. Use the email and password (not the hash!) you just created

---

## Method 3: Upgrade to Paid Plan ($7/month)

If you upgrade to Render's Starter plan, you get:
- ✅ Shell access (run `npm run admin:create -w server`)
- ✅ Zero downtime deployments
- ✅ No cold starts
- ✅ SSH access
- ✅ Persistent disks

This is recommended for production use.

---

## Verify Admin Access

After creating your admin user, test it:

1. **Log in** with your admin credentials
2. You should see **"Admin Dashboard"** in the navigation
3. Click it to access admin features:
   - View all bookings
   - Manage testimonials
   - View statistics

---

## Troubleshooting

### "Invalid email or password"
- Check you're using the actual password, not the hash
- Verify the email matches exactly (case-sensitive)

### "No admin dashboard showing"
- Check the user's role in database:
  ```sql
  SELECT role FROM users WHERE email = 'your-email@example.com';
  ```
- Should return: `admin`

### Can't connect to Neon
- Make sure you're in the right project
- SQL Editor is in the left sidebar
- May need to allow your IP address

---

## Security Note

After creating your admin user:
- ✅ Use a strong password (12+ characters)
- ✅ Enable 2FA if available
- ✅ Don't share admin credentials
- ✅ Change the default admin email/password immediately

---

**Recommended**: Use **Method 1** (Register + Database Update) - it's the easiest and safest!

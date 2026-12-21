# Omo Tour

A React + TypeScript visitor experience, Node.js API, and MySQL database foundation for Omo Tour. This is not a plain HTML/PHP website.

## Requirements

- Node.js 20+
- MySQL 8+

## Run locally

1. Install dependencies from the project root:

   ```sh
   npm install
   ```

2. Create the database schema and starter catalog:

   ```sh
   mysql -u root -p < database/schema.sql
   mysql -u root -p gamo_tourism < database/seed.sql
   ```

3. Copy `server/.env.example` to `server/.env`, set your MySQL credentials, and replace `SESSION_SECRET` with a random value of at least 32 characters.

4. Start the frontend and API:

   ```sh
   npm run dev
   ```

   The React development site is at `http://localhost:5173`; the API is at `http://localhost:3001`.

5. To create the initial admin account, set a unique `ADMIN_PASSWORD` (at least 12 characters) in `server/.env`, then run:

   ```sh
   npm run admin:create -w server
   ```

## Current implementation

- Responsive React visitor site with destinations, experiences, Leaflet/OpenStreetMap, saved places, and a booking request form.
- Visitor registration and sign-in use server-side password hashing, role checks, secure HTTP-only session cookies, and CSRF tokens.
- Express API includes public catalog reads, visitor-owned booking reads, capacity-checked booking requests, admin-protected testimonial management, and a compact admin overview endpoint.
- MySQL schema covers visitors/admins, destinations, package itineraries, bookings, payments, reviews, admin-managed testimonials, favorites, and settings.
- Admins can add, edit, publish, and delete Our Story testimonials, including the traveler name, photo, quote, and selected destination/package. Uploads accept JPG, PNG, or WebP up to 3 MB and are stored under `server/uploads/`; configure persistent storage and backups for production.
- Signed-in users can change their account name and login email after confirming their current password, and optionally set a new password from the admin workspace’s Account settings.
- The admin dashboard metrics are a UI preview; their sample numbers are not live production data.
- Destination and tour cards use locally bundled Wikimedia Commons photographs. Keep the creator, source, and license attributions with the images; the attribution records are in `client/src/photoCredits.ts`. A few destination photos are clearly labeled reference images rather than verified photos of that exact place.
- Package prices are stored in Ethiopian birr; the visitor site shows indicative US dollar equivalents using the dated Xe exchange rate shown on the page. Verify the rate, prices, copy, and coordinates locally before publishing.

MySQL is required for registration, sign-in, live booking persistence, and publishing testimonials. On an existing installation, run `database/schema.sql` again to create the testimonials table. The browser experience can be built independently while the database is being configured.

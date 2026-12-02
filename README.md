# AJIO Full-Stack E-Commerce (Express + Supabase PostgreSQL)

## 1. Configure Supabase
1. Create/open your Supabase project.
2. In Supabase Dashboard > SQL Editor > New query, paste and run `supabase_schema.sql`.
3. In Project Settings > API, copy the Project URL and create/use a **new Secret API key** for the backend.
4. Copy `.env.example` to a file named `.env` in this project root.
5. Put the values in `.env`:
   - `SUPABASE_URL` = your project URL
   - `SUPABASE_SECRET_KEY` = your new secret key
6. Never put the secret key in `public/`, browser JavaScript, screenshots, or GitHub.

## 2. Install and import products
Open PowerShell in this folder (`ajio-ecommerce-project`) and run:
```powershell
npm install
npm run seed
npm start
```
`npm run seed` imports the 42 products from `src/data/products.js` into Supabase. Running it again updates the same product IDs instead of duplicating them.

## 3. Test APIs
- GET `http://localhost:3000/api/health`
- GET `http://localhost:3000/api/products`
- POST `http://localhost:3000/api/users/login` with JSON `{"name":"Nithin","contact":"9876543210"}`
- POST `http://localhost:3000/api/orders` with valid order JSON
- GET `http://localhost:3000/api/orders`

## Notes
- Existing storefront calls `/api/products`, `/api/users/login`, and `/api/orders`; the Express route URLs remain the same.
- This project uses a server-side Supabase secret key. Do not expose it to the browser.
- The existing `database/ajio.sqlite` file is retained as a backup; the updated backend no longer reads it.
- The login endpoint is a simple contact-based user upsert, not full Supabase Auth/password authentication.
- Payment handling in this demo records a selected payment method; it does not process real payments.

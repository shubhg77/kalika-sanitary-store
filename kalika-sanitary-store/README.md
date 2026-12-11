# Kalika Sanitary Store — website starter

A responsive React + Vite storefront with product catalogue, cart, WhatsApp order handoff, customer signup/login, plumber directory and role-protected admin dashboard. Designed for Netlify hosting with Supabase Auth + Postgres.

## 1) What you need
- Node.js 20 LTS or newer and npm
- A free Supabase project: https://supabase.com/
- A free Netlify account: https://www.netlify.com/

## 2) Run locally
1. Extract the ZIP and open the `kalika-sanitary-store` folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Store contact details are preconfigured for Kalika Sanitary Store. Add your Supabase URL and anon/public key; you can override the store details in `.env` if needed.
5. Run `npm run dev` and open the local URL printed in the terminal.

The site can be previewed without Supabase, but login and database-backed admin features need Supabase configured. Demo products are shown until live products are returned from Supabase.

## 3) Configure Supabase
1. Create a Supabase project and open **Project Settings → API**.
2. Copy **Project URL** into `VITE_SUPABASE_URL` and the **anon/public key** into `VITE_SUPABASE_ANON_KEY`.
3. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
4. In **Authentication → URL Configuration**, set your local site URL while testing and your Netlify site URL after deployment.
5. To sign into the admin dashboard without SMS, enable the **Email** provider and create an admin user under **Authentication → Users → Add user**. Set a strong password and confirm the email address. Admin email/password sign-in is restricted to accounts with the trusted admin role.
6. To enable customer phone login, separately enable the **Phone** provider and configure an SMS provider and rate limits. The website sends a real Supabase SMS OTP; it does not generate or display a demo code. Customers enter Indian mobile numbers; the website normalizes them to `+91`.

### Make your account an admin (important)
Admin permissions are intentionally not self-assignable from the website. In Supabase Dashboard open **Authentication → Users**, copy the UUID of the email user you created, then use the trusted Supabase SQL Editor to assign the role:

```sql
UPDATE auth.users
SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
WHERE id = 'PASTE-YOUR-USER-UUID-HERE';
```

Then open the website's **Login / Sign up → Admin login with email**, sign in with that user's email/password, and the dashboard opens. If you change a role for an existing signed-in account, sign out and sign in again to refresh its token. Customer phone OTP can be configured later. Never put a Supabase `service_role` key in `.env` or frontend code. Only the anon/public key belongs in this Vite app.

## 4) Add your store details
Edit `.env` (local) or Netlify **Site configuration → Environment variables** (live):

| Variable | Example / purpose |
|---|---|
| `VITE_STORE_WHATSAPP` | `918477992808` — Kalika WhatsApp, country code + number, digits only |
| `VITE_STORE_PHONE` | `+91 8477992808` |
| `VITE_STORE_ADDRESS` | `Swarg Asharm Road near Railway line Hapur` |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |

The WhatsApp, phone and address defaults are already included in the source code. For Netlify, add/override `VITE_STORE_WHATSAPP=918477992808`, `VITE_STORE_PHONE=+91 8477992808`, `VITE_STORE_ADDRESS=Swarg Asharm Road near Railway line Hapur`, and optionally `VITE_STORE_DELIVERY_AREA=Delivery across Hapur city`. After changing environment variables in Netlify, trigger a new deploy.

## 5) Deploy to Netlify
**Option A — easiest:**
1. Push this project folder to a GitHub repository.
2. In Netlify choose **Add new site → Import an existing project** and select that repository.
3. Build command: `npm run build`; publish directory: `dist` (already set in `netlify.toml`).
4. Add all five environment variables above in Netlify site settings.
5. Deploy. Add the final Netlify URL to Supabase Auth URL Configuration, then redeploy if needed.

**Option B — manual deploy:**
1. Run `npm install` and `npm run build` locally.
2. Upload the generated `dist` folder to Netlify using its manual deploy interface.
3. Configure environment variables in Netlify and redeploy after setting them.

## 6) Admin usage
- Add/update product: Admin dashboard → Products; give each quality/variant a unique Product ID / SKU (or leave it blank for an automatic ID), set its quality, price, category, stock availability and featured status, description, and upload JPG/PNG/WebP photos (up to 5 MB) to the `product-images` Storage bucket. Search and orders include the SKU so different qualities of the same item are easy to tell apart.
- Admin dashboard → Services manages plumbers, interior professionals and property dealers, including phone, area, rating and review. Active contact details are public and do not require login; get permission before publishing personal numbers.
- Admin dashboard → Website settings can show/hide the login/signup, search and cart header buttons, homepage heading, featured products, offers and plumber-services banner. Login/signup is hidden by default and settings are saved for all visitors.
- Admin dashboard → Ads & offers lets you create, hide/show, edit and delete promotional banners. Active offers appear in the moving homepage offer strip and fill up to four advertising banners; remaining banner slots show store-service promotions. The homepage also has bathroom, kitchen and pipe/drainage combo enquiry cards. Coupons support fixed/percentage discounts, minimum cart totals, expiry dates, activation, and deletion.
- Admin dashboard → Customers exports verified names and mobile numbers as an Excel-compatible CSV. Database access is restricted to that customer or a trusted admin.
- Admin dashboard → Orders can record an order received by phone/WhatsApp, including customer contact/delivery details, product variants, delivery/discount amounts and payment status. Bills are non-GST bills (not tax invoices); the database assigns and stores sequential `KSS/YYYY/0001` bill numbers before PDF download.
- Signed-in customer WhatsApp checkouts are saved as order requests. Cart contents clear after WhatsApp opens; customers still need to tap Send in WhatsApp. Guest WhatsApp enquiries are not automatically captured; record received guest orders from Admin → Orders.
- Footer links open public Returns & Warranty and Privacy Policy pages. They explain eligible returns within 7 days, the 48-hour damaged/incorrect item report period, manufacturer-dependent warranty and the site's actual account, address and location handling.
- Admin dashboard → Policies lets an admin edit, delete/unpublish, or recreate either public policy page. Public visitors can read policies but cannot change them. Policy text is stored as text; use `## Heading` on its own line to create a section heading.
- Store contact links in the footer open the phone dialer and Google Maps. In the cart, customers can enter a delivery address or explicitly share their current location; the location is saved in that browser and included in the WhatsApp order. Product cards display each item's current cart quantity and offer a direct cart link after adding.
- Delivery is calculated from the customer's entered distance: up to 1 km free, over 1–2 km ₹50, over 2–5 km ₹150. Delivery outside 5 km is not offered by the site.

## 7) Security notes and limitations
- Database tables have Row Level Security (RLS). Public visitors can read active products, offers, coupons, professional contact details, public policies and storefront visibility settings. Customer records require a verified phone session; customers can read only their own profile and orders. Admin writes/exports require the `role=admin` claim in trusted `app_metadata`. Policy edits/deletes, manual guest order writes and bill numbering require this authenticated admin role.
- Never use a service-role/secret key in browser code, GitHub, or Netlify `VITE_` variables.
- Use a strong unique admin password, email verification, and protect access to the Supabase project itself. Turn on MFA for Supabase dashboard account where available.
- WhatsApp is an order enquiry/handoff, not an online payment gateway. Customer is redirected to WhatsApp to send the message and your team confirms stock, delivery and payment. No card/payment data is collected by this site.
- WhatsApp opening is controlled by the visitor, who may close the tab without sending the message. Confirm every order directly; payment status is recorded manually and is not payment gateway verification.
- Before launch, replace demo products/photos and sample contact details with your actual catalogue, prices, store contact, address and real plumber contacts. Obtain permission before publishing plumber personal contact information.
- This is a starter implementation, not a substitute for a security review before handling high-volume commerce or sensitive customer information.

## Project structure
```
src/main.jsx       React pages, cart, login, admin tools
src/style.css      Responsive storefront styling
src/supabase.js    Supabase client
supabase/schema.sql  Database schema and RLS policies
public/            Store logo and static assets
netlify.toml       Netlify build and SPA routing
.env.example       Required environment variables
```

## Storefront demo additions

The homepage now includes promotional offer cards and a home-delivery enquiry strip. Demo offers render before Supabase is connected. After running the updated `supabase/schema.sql`, the Admin dashboard includes CRUD tabs for:

- Products: create, view, edit, delete, set featured and visibility.
- Plumbers: create, view, edit, delete, manage phone, service area, speciality and visibility.
- Offers / promotional banners: create, view, edit, delete, manage headline, description, badge, offer code, banner image and visibility.
- Orders: view WhatsApp-pending customer requests and records entered by the store team.
- Orders: create manual records for received phone/WhatsApp orders, update payment status, and create/download a sequentially numbered non-GST PDF bill.

Offer cards use WhatsApp enquiry links. Cart checkout calculates delivery and coupon discounts before opening WhatsApp. The distance is entered by the customer; confirm the actual route and final price with the store.

## Before launch

1. Re-run the full updated `supabase/schema.sql` in the Supabase SQL Editor (it is designed to be re-run; it creates/updates tables, product SKUs, order/bill columns and sequence, seeded policy pages, RLS policies and the product photo bucket).
2. Add your real WhatsApp and phone numbers in Netlify environment variables.
3. Add real stock, prices, product images and verified plumber contacts through Admin.
4. Configure the first admin user's `app_metadata.role = "admin"` using a trusted Supabase Admin process. Never expose a service-role key in browser code.


## Kalika store configuration (pre-filled)

- WhatsApp orders and enquiries: `+91 8477992808` (WhatsApp URL uses `918477992808`).
- Store address: `Swarg Asharm Road near Railway line Hapur`.
- Delivery charges: up to 1 km free, over 1–2 km ₹50, over 2–5 km ₹150; the website does not offer delivery beyond 5 km.
- The storefront contact bar, footer, floating WhatsApp button, cart checkout, offer enquiries and builder/project contact use the configured store WhatsApp number.

These are public storefront details. Change them in `.env`/Netlify environment variables or update the fallback values in `src/main.jsx` if required. Never put Supabase service-role credentials in the frontend.

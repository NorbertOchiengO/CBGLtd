# CBG Industries catalogue

A B2B corporate catalogue and enquiry site built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase. This is not an e-commerce application: there is no cart, checkout, or payment processing.

## Development

Install dependencies with `pnpm install`, then start the site with `pnpm dev`. Run `pnpm build` to verify an optimized production build.

## Supabase

The Supabase schema is managed in `supabase/migrations/` and has been applied to the connected Supabase project. It includes categories, products, many-to-many product/category assignments, administrator memberships, enquiries, RLS policies, and a product image bucket.

The public catalogue reads published products and active categories from Supabase. Product/category writes and enquiry reads require an active row in `public.catalog_admins`. Public visitors can only insert validated enquiries; they cannot read enquiry records. Public enquiries are server-validated, protected by a honeypot, and rate-limited to five submissions per hour per hashed client address. The raw address is not stored.

Product images use the `cbg-product-images` Storage bucket. Uploads are limited to JPEG, PNG, or WebP files up to 5 MB; only authorized catalogue administrators can upload or delete images. The bucket serves published product images publicly.

## Environment configuration

Supabase integration variables are supplied by the project and should not be committed or copied into source files. The application uses:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for browser/server-scoped Supabase clients.
- `SUPABASE_SERVICE_ROLE_KEY` only in server-only code for the enquiry rate-limit and first-admin setup operations. Never expose it to the browser.
- `SUPABASE_JWT_SECRET` only on the server to HMAC the forwarded client address for rate limiting.
- `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` for the v0 Supabase email-confirmation redirect flow.
- `CBG_BOOTSTRAP_ADMIN_EMAIL` to restrict one-time administrator enrollment to one client-approved email address.

Keep these variables configured in the Vercel project environments used by the deployment. Do not put actual values in this file or in Git.

## First administrator

There is no public administrator registration. The project owner configures `CBG_BOOTSTRAP_ADMIN_EMAIL`, then the designated person opens `/admin/setup` and submits that exact email with a new password. Supabase sends an email confirmation; the callback grants the first `catalog_admins` membership only after the address is confirmed. The endpoint refuses setup for other addresses and closes enrollment once an administrator exists. Subsequent administrators must be provisioned by an authorized operator.

After confirming the email, sign in at `/admin/login`. Administrators manage products, categories, images, publication status, and enquiries from the protected dashboard.

## Demonstration content and outstanding client inputs

The database is seeded with the 11 product names supplied in the project brief. Images and descriptions are illustrative, availability is unconfirmed, and category assignments for “Relreading Materials,” “Mounting,” and “Roller Rubbering” are intentionally left unassigned pending clarification. Do not present these entries as verified inventory or specifications.

The supplied CBG logo was not present in the project assets; the header currently uses a temporary typographic identifier, not a recreation of the logo or tagline. Direct phone, email, WhatsApp, company-profile claims, and email notifications still require client-confirmed details. Enquiries are saved to Supabase and available in the admin inbox; outbound email notifications are not configured.

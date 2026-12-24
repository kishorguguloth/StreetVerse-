# StreetVerse authentication

The login and signup forms now use Supabase Auth. Email confirmation is controlled by your Supabase project settings. If confirmation is enabled, signup displays a confirmation message until the user confirms their email. Password recovery uses `/forgot-password` and `/reset-password`.

## Setup

1. Create or select a Supabase project and enable the Email provider under Authentication.
2. Copy `.env.example` to `.env.local` and fill in the URL, publishable key and legacy anon key from your own project. Never commit `.env.local`.
3. In Authentication > URL Configuration, configure the deployed site URL and allow the redirect URLs `https://your-domain/dashboard` and `https://your-domain/reset-password` (plus local development equivalents).
4. Install dependencies and run `npm run dev`.

## Security and remaining work

Do not put service-role or secret keys in `NEXT_PUBLIC_*` variables. Supabase Auth manages its own session and refresh tokens. Passwords must never be stored in localStorage.

**Important:** This initial change connects forms to authentication, but does not yet enforce server-side authorization for dashboard/world routes or Supabase Realtime policies. Existing profile and multiplayer identifiers in browser storage are not proof of identity. Before production, implement server-side route checks, verified user identities, and Supabase RLS/Realtime authorization policies. Password-reset links must be configured correctly in Supabase.

## Sign-in navigation and callback

- Signed-in homepage buttons link directly to the world or dashboard.
- Dashboard, profile, and world verify the user's claims on the server and redirect anonymous visitors to login.
- The Next.js 16 proxy refreshes Supabase cookie-based sessions.
- The signup email redirect now targets `/auth/callback?next=/dashboard`, which exchanges the authorization code for a session.
- The login form honors safe relative `next` destinations and provides a sign-out action.

**Supabase dashboard configuration:** Authentication > URL Configuration must allow `https://YOUR_DOMAIN/auth/callback` and the matching localhost URL. Set Site URL to the real deployed domain for production. Update email templates as necessary; older confirmation emails may still link to localhost and should be re-sent.

**Deployment:** This feature branch is not live until merged and deployed. Set the same Supabase environment variables on your hosting provider and restart/redeploy.

**Known limitations:** Profiles are still saved in browser localStorage, not per-user database records. Realtime multiplayer still uses an anonymous Supabase client and client-generated identifiers; do not treat presence data as verified identity. Configure Realtime access controls before enabling trusted/private rooms. Build, end-to-end login and cross-browser confirmation have not yet been verified.

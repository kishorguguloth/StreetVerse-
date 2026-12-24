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

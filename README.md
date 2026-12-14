# Trinity

A small astrology site. One Node process serves the React app, the request form, and a SQLite file.

## Run locally

```bash
npm install
npm run dev
```

The site is at [http://localhost:5173](http://localhost:5173). The API listens on port 3000.

Copy `.env.example` to `.env` before connecting Google or Stripe. The site runs without those values. The deposit step stays a placeholder, and `/admin` explains that Google sign-in is not connected.

## Pages

- `/` is the business page. The sentences on the public pages are directions for where the real copy goes.
- About astrology, Meet Trinity, and Reading types are in the nav. Reading types opens on tap, with three placeholder readings. Prices are placeholders.
- Booking is the form, then a required card deposit. A saved form is `awaiting_deposit`. Nothing on the site says the reading is booked.
- When Stripe is connected, set `STRIPE_DEPOSIT_LINK` to a Stripe **card** Payment Link (`https://buy.stripe.com/...`). The same deposit step then sends the visitor to that checkout. Leave it empty until then.
- `/admin` is the form inbox. It is not linked in the nav. Google sign-in allows only `ADMIN_EMAIL`.

## Environment

- `ADMIN_EMAIL` — the only Google account that can open the inbox
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — from a Google Cloud OAuth client
- `GOOGLE_CALLBACK_URL` — `http://localhost:3000/auth/google/callback` locally, and `https://YOUR_DOMAIN/auth/google/callback` in production
- `PUBLIC_ORIGIN` — `http://localhost:5173` in development so sign-in returns to the Vite site. Leave it unset in production.
- `SESSION_SECRET` — required in production
- `STRIPE_DEPOSIT_LINK` — the card Payment Link, empty until Stripe is connected
- `PORT` — defaults to 3000
- `DATABASE_PATH` — defaults to `data/trinity.db`

If the Google consent screen stays in testing, add her Gmail as a test user.

## Production

```bash
npm run build
NODE_ENV=production SESSION_SECRET=replace-me npm start
```

The `Dockerfile` builds the client and serves it with the API. `/health` is the process check. On Fly.io, rename the app in `fly.toml`, create a volume mounted at `/app/data`, and set the environment variables as secrets. Keep at least one machine running so the SQLite file stays with the process.

Back up the database with:

```bash
npm run backup
```

That writes `data/backups/trinity-YYYY-MM-DD.db` using SQLite’s backup API. A plain file copy can be inconsistent while the site is running.

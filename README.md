# royal-bikers

Royal Bikers invitation page. Current campaign: "Ride into 2027", £200 off any 2027 or 2028 tour booked by 31 December 2026.
The Motorcycle Live 2026 version is in git history (`e2e1ab3`).

Static site: `index.html` + `img/`.

## Claims and RSVPs

- The form posts to `/api/claim` (Vercel function), which saves to MongoDB Atlas, database `royalbikers`, collection `claims2027`. One row per email; resubmitting updates it.
- Motorcycle Live RSVPs stay in the `rsvps` collection.
- Admin panel: `/admin`. It switches between the two lists and has search, delete and CSV download.
- After 31 December the page drops the offer by itself and becomes a general tour enquiry page.

### Vercel environment variables

See `.env.example`: `MONGODB_URI`, `MONGODB_DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET`.

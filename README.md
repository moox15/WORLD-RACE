# WORLD RACE — 3D TikTok LIVE Horse Race

## Run locally
```bash
npm install
# Terminal 1: API + SQLite backend
ADMIN_PASSWORD="change-this-password" TIKFINITY_WEBHOOK_SECRET="change-this-secret" npm start
# Terminal 2: Vite frontend
npm run dev
```
Open http://localhost:5173 for the race and http://localhost:5173/admin for the admin panel. Vite proxies /api requests to port 3001.

## Admin and persistence
- Admin login is protected by the server-side ADMIN_PASSWORD environment variable.
- Country and gift configuration is persisted in SQLite (world-race.sqlite, configurable with DB_PATH).
- Country and gift changes are stored in the database; deleting from the UI disables records to preserve event history.
- Never commit secrets. Set SESSION_SECRET, ADMIN_PASSWORD, and webhook secrets in the deployment environment.

## TikFinity webhook
Configure TikFinity to POST gift events to `/api/webhooks/tikfinity` and send `x-webhook-secret` with the value configured as TIKFINITY_WEBHOOK_SECRET. Example body:
```json
{"giftName":"Rose","giftId":"5655","uniqueId":"viewer_name","repeatCount":1}
```
The bridge matches gifts by provider_gift_id first, then by gift name. Configure the TikTok Gift ID in Admin → Gifts. Matched events are saved in SQLite and broadcast over Server-Sent Events at `/api/events`.

A generic direct-provider webhook adapter is available at `/api/webhooks/direct` and requires DIRECT_PROVIDER_SECRET. A TikTok LIVE provider/connector must still be installed and configured to forward normalized events; this repository does not claim an official direct TikTok API connection.

## Important deployment note
Run the Node backend on a persistent Node host with writable disk or configure DB_PATH on a persistent volume. The frontend alone on a static host cannot run SQLite, sessions, or webhooks. Use HTTPS in production and set SESSION_SECRET, ADMIN_PASSWORD, TIKFINITY_WEBHOOK_SECRET, and optionally DIRECT_PROVIDER_SECRET.

# J&T Philippines Tracker

Installable PWA starter for tracking J&T Express Philippines shipments using 17TRACK API v2.4, with webhook-driven status updates and Android Web Push notifications.

## Important integration notes

- 17TRACK automatically detects the carrier when carrier is omitted. Verify that J&T Philippines tracking numbers resolve to the correct carrier in your 17TRACK account.
- Keep the 17TRACK API key on the server only (TRACK17_API_KEY).
- Configure the webhook URL as https://YOUR-DOMAIN/api/webhooks/17track.
- Before production, implement and test webhook signature verification against the exact scheme/header documented for your API account. The sample endpoint has a TODO and must not be treated as a trusted production webhook.
- Confirm v2.4 gettrackinfo and webhook response fields against your API account documentation. The parser is a starter adapter.
- Web Push requires HTTPS and VAPID keys. Generate them with npx web-push generate-vapid-keys.
- This is a shipment event tracker, not GPS. Updates appear when J&T/17TRACK receives scan events.

## Run locally

1. Install Node.js 20+.
2. Run npm install.
3. Copy .env.example to .env and set TRACK17_API_KEY.
4. Run npm run build.
5. Run npm run server.
6. Open http://localhost:3000.

## Deploy

Use a Node-capable host with HTTPS and persistent storage. Static-only hosting will not work because the API key, SQLite database, webhook endpoint and push delivery require a backend. Configure environment variables and persistent storage for data.sqlite, then add the webhook URL to 17TRACK.

## Included

- Add/remove tracking numbers
- SQLite persistence
- 17TRACK v2.4 registration wrapper
- Webhook receiver starter
- Shipment list and event timeline UI
- PWA manifest and service worker
- Web Push subscription and notification delivery

## Production hardening required

- Verify webhook signatures before processing
- Confirm J&T Philippines carrier detection and payload mappings with real parcels
- Add authentication/private access control
- Add pagination, rejected-number feedback and robust status mapping
- Test Android push and configure HTTPS

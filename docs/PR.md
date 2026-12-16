# Build Forma guest catalogue and product enquiries

Implements five curated home picks, category ranking, search, product details and guest enquiries. Laravel retrieves Fake Store data and images. React renders the catalogue. Mailpit captures sales emails locally.

## Review

Run `docker compose up --build -d` and open http://127.0.0.1:8000. Search for Fjallraven, open the backpack and send a test enquiry. Check http://127.0.0.1:8025 for a matching email. See the README for test commands and screenshots.

## Trade-offs

The small catalogue is searched in the browser. A cached snapshot covers short outages. A cold start still requires Fake Store. Mail is synchronous and the local inbox is temporary. The browser test relies on live sample inventory.

## Checks

- TypeScript and Vite production build
- PHP tests for data mapping, caching, validation, duplicate requests and mail failures
- Playwright guest flow with local inbox verification

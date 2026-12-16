# Forma

Browse a guest catalogue, compare products and send sales a question about a specific item.

![Forma home page with five featured products](docs/catalogue.png)

## Run locally

From the feature branch with Docker Compose v2 running, use one command.

```sh
docker compose up --build -d
```

Open [Forma](http://127.0.0.1:8000) and [the Mailpit inbox](http://127.0.0.1:8025).
Ports 8000, 8025 and 1025 must be available. Internet access is needed for the build and Fake Store.
No account, API key, database migration or local .env file is needed for Compose.

1. Check the five featured items. Open Electronics to compare the leading item with the remaining products.
2. Press / and search for Fjallraven. Open the backpack.
3. Choose Enquire, enter a test name and guest@example.test, then send.
4. Look for Thank you and confirm the product, contact details and message in Mailpit. All demo mail stays local.

Rebuild after changing source. Run `docker compose down` to stop and remove the demo containers and their temporary data.

## Design

React with TypeScript keeps the search, carousel and form states explicit. Laravel handles HTTP, validation, caching and mail in one application. Vite builds the browser assets. One origin keeps CSRF and session handling straightforward.

```mermaid
flowchart LR
    React -->|page and images| Laravel
    Laravel --> ProductProvider --> FakeStore
    React -->|POST /enquiries| Laravel
    Laravel --> ProductEnquiry --> Mailpit
```

Change the five IDs in config/catalogue.php to curate the home page. Set SALES_EMAIL in the app service environment to change the recipient. The default is sales@forma.test. Compose uses an ephemeral application key so browser sessions expire after restart. This setup is for local review.

## Verification

The PHP suite uses simulated upstream responses. Run it inside the app container with an isolated cache and a disposable test key.

```sh
docker compose exec -T -e APP_ENV=testing -e CACHE_STORE=array -e SESSION_DRIVER=array -e MAIL_MAILER=array -e LOG_CHANNEL=null -e APP_KEY=01234567890123456789012345678901 app php artisan test --do-not-cache-result
```

The browser test uses the live Fake Store catalogue and local Mailpit. With Node 22 and Chrome installed on the host, run `npm ci` then `npm run test:e2e`. CI installs Chromium instead. Run `npm run build` to type-check and bundle.

[Mobile homepage](docs/mobile.png) · [Enquiry screenshot](docs/enquiry.png) · [Decisions](DECISIONS.md) · [AI usage and time breakdown](AI_USAGE.md)

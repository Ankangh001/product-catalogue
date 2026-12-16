# Forma · Product catalogue

Browse clothing, electronics and jewelry, find a product, then send a question about it to sales. The demo delivers enquiries to a local Mailpit inbox so you can inspect the entire flow without an account.

**[Open the application source](https://github.com/Ankangh001/product-catalogue/tree/codex/catalogue-ui) · [Review pull request #1](https://github.com/Ankangh001/product-catalogue/pull/1) · [View automated checks](https://github.com/Ankangh001/product-catalogue/actions)**

> The implementation lives on `codex/catalogue-ui`. The `main` branch contains the Laravel baseline and this guide. The pull request stays open for review.

![Forma desktop catalogue with a featured jacket and five selected products](https://raw.githubusercontent.com/Ankangh001/product-catalogue/codex/catalogue-ui/docs/catalogue.png)

[Quick start](#quick-start) · [Demo](#try-the-five-customer-journeys) · [Tests](#run-the-tests) · [Local development](#develop-with-local-php-and-node) · [Architecture](#how-it-works) · [Troubleshooting](#troubleshooting)

## Quick start

Install Git and Docker with Compose v2. Start Docker Desktop or the Docker Engine. You need an internet connection for the first build and for Fake Store data. Leave local ports **8000**, **8025** and **1025** free. Docker supplies PHP, Composer, Node and Mailpit.

### Fresh clone

```sh
git clone --branch codex/catalogue-ui https://github.com/Ankangh001/product-catalogue.git
cd product-catalogue
docker compose up --build -d
```

### Already cloned the repository

From the repository root, save any local edits before switching branches.

```sh
git fetch origin
git switch codex/catalogue-ui
git pull --ff-only origin codex/catalogue-ui
docker compose up --build -d
```

Once on the feature branch, **`docker compose up --build -d`** is the only setup command. Compose provides the demo configuration and generates an application key at startup. No local `.env`, database setup, API key or paid service is required.

| Service | Address | Purpose |
| --- | --- | --- |
| Forma | [Open catalogue](http://127.0.0.1:8000) | Browse, search and enquire |
| Mailpit | [Open inbox](http://127.0.0.1:8025) | Inspect messages sent to `sales@forma.test` |
| SMTP | `127.0.0.1:1025` | Local capture port for the optional host PHP setup |

These addresses work on the machine running Docker. The first page may take longer while Laravel retrieves the catalogue and images.

## Try the five customer journeys

1. **Home** — Cycle through the hero and check the five cards under Top rated. The carousel and grid share the same picks.
2. **Category** — Open [Electronics](http://127.0.0.1:8000/?category=Electronics). The highest-rated item appears first, followed by the remaining items.
3. **Search** — Press `/`, enter `Fjallraven` and press Enter or click Search. Try a nonsense term to check the empty state.
4. **Details** — Open the backpack to see its image, price, rating and description. Use the browser Back button to restore the search.
5. **Enquiry** — Choose **Enquire**, enter a test name and `guest@example.test`, add a message and send. Check the thank-you confirmation and open [Mailpit](http://127.0.0.1:8025) to verify the recipient, product, sender and message. Use Escape to close the drawer.

The demo captures mail locally. Use synthetic contact details. A repeated identical submission within one minute is blocked.

<p>
  <img src="https://raw.githubusercontent.com/Ankangh001/product-catalogue/codex/catalogue-ui/docs/mobile.png" width="290" alt="Mobile catalogue and category navigation">
  <img src="https://raw.githubusercontent.com/Ankangh001/product-catalogue/codex/catalogue-ui/docs/enquiry.png" width="290" alt="Mobile product enquiry form">
</p>

## Manage the Docker demo

Run these commands from the repository root as needed.

| Task | Command |
| --- | --- |
| Check prerequisites | `git --version`, `docker version`, `docker compose version` |
| Validate Compose configuration | `docker compose config --quiet` |
| Check running services | `docker compose ps` |
| Follow logs until Ctrl+C | `docker compose logs -f --tail=100 app mailpit` |
| List application routes | `docker compose exec app php artisan route:list` |
| Clear the local product and image cache | `docker compose exec app php artisan cache:clear` |
| Rebuild after editing source | `docker compose up --build -d` |
| Pause and resume the demo | `docker compose stop` then `docker compose start` |
| Remove demo containers and temporary inbox data | `docker compose down` |

Source is copied into the image. Rebuild after source changes. Restarting the app generates a fresh key, so reload open forms before submitting.

## Run the tests

### Laravel feature tests

With Compose running, execute this single command in PowerShell, Bash or a similar shell. It uses a disposable test key and isolated in-memory services. Never reuse the example key for a running application.

```sh
docker compose exec -T -e APP_ENV=testing -e CACHE_STORE=array -e SESSION_DRIVER=array -e MAIL_MAILER=array -e LOG_CHANNEL=null -e APP_KEY=01234567890123456789012345678901 app php artisan test --do-not-cache-result
```

The [feature suite](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/tests/Feature/CatalogueTest.php) fakes upstream responses. It covers featured order, cache reuse, unsafe image URLs, outages, invalid input, duplicate prevention and retry after mail failure.

### Browser test and frontend build

Keep Compose running. Install Node.js 22 with npm and Google Chrome on the host for these optional commands.

```sh
npm ci
npm run build
npm run test:e2e
```

The build type-checks TypeScript before bundling with Vite. The [Playwright test](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/tests/catalogue.spec.js) uses live sample inventory, submits a synthetic enquiry and reads the local Mailpit API to verify delivery. It expects the default ports, recipient and sample backpack to be available.

To run in a visible browser or inspect a failure, use one of these commands.

```sh
npm run test:e2e -- --headed
npm run test:e2e -- --debug
```

[GitHub Actions](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/.github/workflows/checks.yml) builds the containers, runs PHP tests and installs Chromium for the browser test on pushes and pull requests.

## Develop with local PHP and Node

This optional workflow runs Laravel and Vite on your machine and only Mailpit in Docker. Use PHP 8.2 or 8.3 with PDO SQLite, cURL, OpenSSL, fileinfo, mbstring and XML support, Composer 2, Node.js 22 and npm. Stop the containerized app first if it occupies port 8000.

```sh
docker compose stop app
docker compose up -d mailpit
php -v
composer --version
node -v
npm -v
composer install
npm ci
```

On a fresh clone only, create missing local files. These commands work in PowerShell and Bash and preserve existing files.

```sh
php -r "if (!file_exists('.env')) copy('.env.example', '.env');"
php -r "if (!file_exists('database/database.sqlite')) touch('database/database.sqlite');"
```

Generate the application key once for a new environment. The default host configuration uses SQLite for sessions and cache.

```sh
php artisan key:generate
php artisan migrate
npm run build
php artisan serve --host=127.0.0.1 --port=8000
```

For live frontend updates, run `npm run dev` in a second terminal. Open the Laravel URL on port 8000. Stop each server with Ctrl+C. Useful host-side checks include the following.

```sh
php artisan test
php artisan test --filter=CatalogueTest
php artisan route:list
php artisan config:clear
php artisan cache:clear
```

For an optional style audit, run `php vendor/bin/pint --test app routes tests/Feature`. It reports formatting differences without editing files.

## How it works

React 19 and TypeScript keep the carousel, search and form states explicit. Laravel 12 handles product retrieval, validation, CSRF protection, caching and SMTP delivery. Serving the page and images from one origin keeps provider URLs and mail settings out of the client.

```mermaid
flowchart LR
    Guest[Browser · React and TypeScript] -->|Page and images| App[Laravel]
    App --> Provider[ProductProvider]
    Provider --> Cache[Local cache]
    Provider --> Store[Fake Store API]
    Guest -->|POST /enquiries| App
    App --> Form[Validate and resolve product]
    Form --> Mail[ProductEnquiry]
    Mail --> Inbox[Mailpit]
```

| Request | Behaviour |
| --- | --- |
| `GET /` | Laravel embeds normalized product data in the page. React displays the curated picks. |
| `GET /?category=Electronics` | React groups the selected category by rating. |
| `GET /?q=Fjallraven` | Case-insensitive substring search across name, category and description. |
| `GET /?product=1` | Product details with an enquiry action. |
| `GET /products/1/image` | Laravel validates the provider path and image type before serving the image. |
| `POST /enquiries` | CSRF-protected form accepting `product_id`, `name`, `email` and optional `message`. Returns 201 when SMTP accepts the message. |

### Where to make changes

| Area | Files and settings |
| --- | --- |
| Homepage selection | [config/catalogue.php](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/config/catalogue.php) lists IDs 3, 5, 11, 18 and 12 in display order. Missing picks fall back to rating and then ID. |
| Product source | [ProductProvider](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/app/ProductProvider.php), [FakeStoreCatalogue](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/app/FakeStoreCatalogue.php) and [service binding](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/app/Providers/AppServiceProvider.php). Products cache for 10 minutes. A last-good snapshot can cover an outage for up to 24 hours. Images cache for one day. |
| Browser data | [ProductResource](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/app/Http/Resources/ProductResource.php) and [web routes](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/routes/web.php) |
| UI and theme | [React components](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/resources/js/catalogue.tsx) and [catalogue CSS](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/resources/css/catalogue.css) |
| Enquiry handling | [Validation](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/app/Http/Requests/EnquiryRequest.php), [controller](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/app/Http/Controllers/EnquiryController.php), [mailable](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/app/Mail/ProductEnquiry.php) and [email template](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/resources/views/enquiry.blade.php) |
| Local environment | [Compose](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/compose.yaml), [Dockerfile](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/Dockerfile) and [example environment](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/.env.example) |

### Configuration

Use the app service's `environment` block in Compose or the local `.env` file for host development. Compose does not copy your host `.env` into the app image. Keep credentials out of Git.

| Setting | Docker demo | Host development |
| --- | --- | --- |
| `MAIL_MAILER` | `smtp` | `smtp` |
| `MAIL_HOST` | `mailpit` | `127.0.0.1` |
| `MAIL_PORT` | `1025` | `1025` |
| `SALES_EMAIL` | `sales@forma.test` | `sales@forma.test` |
| `SESSION_DRIVER` and `CACHE_STORE` | `file` | `database` |

The demo uses guest access, USD pricing and synchronous mail. Five attempts per IP per minute are allowed. SMTP acceptance confirms handoff to the mail server. The local setup is intended for evaluation and development.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Compose cannot find a configuration file | Run `git branch --show-current` and confirm you are at the repository root on `codex/catalogue-ui`. |
| Docker daemon unavailable | Start Docker Desktop or Docker Engine and retry `docker version`. |
| Address already in use | Check `docker ps` and stop the conflicting local service. A local Artisan server and Compose cannot both use port 8000. |
| Catalogue unavailable on first visit | Check internet access to Fake Store, inspect `docker compose logs --tail=100 app` and retry. A cold start has no cached data. |
| Stale UI or missing Vite assets | Rebuild with `docker compose up --build -d`. For local PHP run `npm run build` and reload. |
| No email | Check both services with `docker compose ps`, verify SMTP settings and inspect `docker compose logs --tail=100 app mailpit`. |
| 409, 419, 422 or 429 | Wait a minute for a duplicate or rate limit, reload an expired session, or correct invalid input. |
| Browser test cannot launch | Install Chrome on the host and run `npm ci` from the implementation branch. |

## Engineering notes

- [Decisions and assumptions](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/DECISIONS.md) explains trade-offs, limitations and next steps.
- [AI usage and time breakdown](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/AI_USAGE.md) distinguishes the hands-on estimate from reconstructed elapsed time.
- [Agent instructions](https://github.com/Ankangh001/product-catalogue/blob/codex/catalogue-ui/AGENTS.md) records the scope and acceptance criteria.
- [Pull request #1](https://github.com/Ankangh001/product-catalogue/pull/1) contains the implementation diff and review notes.

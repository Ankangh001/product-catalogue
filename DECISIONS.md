# Decisions and assumptions

- Guests can complete every journey. No accounts, cart or checkout are needed.
- The owner chooses five product IDs in configuration. The carousel and grid use the same selection. Missing IDs fall back to the highest remaining ratings, then lowest ID. If fewer than five exist we show the available products.
- The first highest-rated product in each category leads. Ties follow catalogue order. A one-item category has no additional section.
- Search trims whitespace and performs a case-insensitive substring match against title, description or category. Suggestions show the first four matches. Blank searches show home. The URL preserves the search when navigating back.
- The current dataset is small enough to embed in the Laravel page. ProductResource strips external image URLs. For a larger source, move search and pagination to Laravel. Swap the ProductProvider binding to change the source.
- A ten-minute product cache limits requests. A successful snapshot is usable for up to one day after a failure. A cold failure returns 503 with a retry link. Images cache separately for one day. Prices are displayed in USD.
- Name and email are required. Message is optional. The server resolves the product and chooses the recipient. SMTP acceptance triggers confirmation. Final delivery beyond the SMTP server is not guaranteed.
- Five requests per minute per IP and a one-minute duplicate lock limit repeat sends. A transport exception releases the lock. Shared cache and durable idempotency would be needed across multiple instances.
- The demo uses synchronous mail for immediate feedback. A production service would need a durable outbox, delivery monitoring, a persistent application key and a production web server.
- With another day, test keyboard and screen reader flows, isolate browser fixtures from upstream outages, and add provider contract tests. The live smoke test currently depends on the sample inventory remaining available.

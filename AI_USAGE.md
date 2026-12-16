# AI usage

OpenAI Codex (GPT-6) assisted with planning, implementation and verification. [AGENTS.md](AGENTS.md) records repository scope and the acceptance criteria.

## Decisions shaped by the conversation

1. Extract the five customer journeys from the brief and keep work within those bounds.
2. Build the React and TypeScript interface against local data before connecting Laravel to Fake Store.
3. Keep browsing and enquiries guest-only after discussing whether authentication was necessary.
4. Serve both metadata and images through Laravel. Inspect browser requests for accidental direct provider access.
5. Exercise the complete enquiry flow in Chrome and inspect the captured Mailpit message.

## Corrections during review

The initial Docker image ran the application but produced warnings during clean-checkout PHP tests. The test runner expected an environment file and tried to write PHPUnit cache data into the read-only application directory. The revised image creates an empty environment file and the container test command disables the result cache.

Adding that file caused the development server to drop the container-provided application key when starting its child process. A clean browser test caught HTTP 500 and the Laravel log identified the missing key. The container now starts Artisan with --no-reload to preserve its environment.

The first mobile layout wrapped the final category onto a separate line. The navigation now scrolls horizontally on narrow screens.

## Time record

The development session was interrupted between tasks. A reliable breakdown for planning, building, testing and human review was not recorded. The candidate should supply their actual time before submission.

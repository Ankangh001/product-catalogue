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

My rough estimate for hands-on involvement is five minutes. Codex performed the implementation and ran the checks. I did not time each activity separately.

The following reconstruction uses local file creation times and Git history on December 16 (IST). It shows elapsed windows, including waiting and breaks. Testing overlapped development.

| Phase | Observed window | Evidence |
| --- | --- | --- |
| Setup and planning | 10:44–10:52 (8 min) | Laravel baseline, scope instructions and first npm lockfile |
| Building and iterative checks | 10:52–11:58 (66 min) | React views, provider integration, enquiry flow and browser test creation |
| Integration testing and fixes | 11:58–12:03 (5 min) | Playwright, Docker checks and startup fix |
| Final documentation and cleanup | 12:03–12:04 (1 min) | Reviewer notes and file normalization |

The original commit window spans about 80 minutes. A separate December 17 pass updated the theme, checked desktop and mobile layouts and reran the build, PHP and browser tests. Human review time was not tracked separately.

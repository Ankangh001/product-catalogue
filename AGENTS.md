# AI-Native Engineer challenge

Applies to the entire repository. Read this before each task.

## Project working rules

- Identify which requirement below the user's current task supports. Complete
  only the requested step, verify it and stop. This brief does not authorize
  implementing the whole backlog, pushing changes, inviting reviewers or
  sending messages.
- If a change expands scope or conflicts with the brief, explain the conflict
  and wait for the project owner's direction. Avoid carts, payments, checkout,
  login, admin panels, AI product features and unrelated refactoring.
- For ordinary gaps in acceptance criteria, make a reasonable assumption,
  record it and proceed. Do not email assessors for clarification.
- Keep the Laravel baseline on main. Use a feature branch for development.
  Preserve unrelated user changes. Leave the submission PR open.
- Laravel is our backend. React with TypeScript is the chosen web client. Tailwind, Docker, Mailpit and test frameworks are optional.

## Required customer journeys from the PDF

1. **Home** — Display exactly the five products chosen as top rated. Verify
   their identities and document how the selection is made.
2. **Category** — Clicking a category link shows its top-rated products and
   additional products in that category. Document ranking and small-category
   behavior.
3. **Search** — Entering a term and clicking Search shows only products with
   matching text. Document searched fields and matching rules.
4. **Product** — Clicking a product tile opens that product's details page.
5. **Enquiry** — Enquire on the product page opens a contact form. On valid
   submission the sales inbox receives an email and the customer sees a
   thank-you message. Verify with a local test inbox. Handle send failures
   without showing false success.

## Technical constraints from the PDF

- Choose one client and one backend and justify both in the README. Allowed
  clients are React web (TypeScript preferred), iOS (Swift or Objective-C)
  or Android (Kotlin or Java). Backends are Laravel or Node.js (TypeScript
  preferred).
- All product data must pass through our backend. Fake Store API is optional.
  Never call it directly from the client. Keep frontend, backend and product
  source responsibilities clear. Make the data provider, presentation and
  email provider easy to replace without speculative infrastructure.
- Any included infrastructure must be AWS-compatible. Deployment is optional.
- Local setup must take under 10 minutes following the README, without paid
  services or new reviewer accounts. Aim for one or two web setup commands.
  Mobile must run on the iOS Simulator or Android Emulator with a local backend.
- Use .env.example with safe placeholders. Never commit secrets or local .env.
- Keep code readable and consistent. Validate inputs, handle failures and
  review security basics. Test the critical journeys and relevant failure
  cases. Report tests run, results and anything unverified.

## Development records and submission requirements

- Use AI to plan and build. Review all generated code and docs. The candidate
  must understand and defend every decision and be ready for a 45-minute
  walkthrough with a small live change.
- Aim for 2–3 hours. Report actual time split across planning, building,
  testing and review, including any overrun. Never invent times or results.
- README.md covers setup, configuration, running the app and stack rationale.
  Include test commands and instructions for verifying email locally.
- DECISIONS.md or a README section covers assumptions, trade-offs, omitted
  or simplified requirements and reasons, how the design can evolve and
  what to do with one more day.
- AI_USAGE.md records actual tools and models, agent instructions, any plan
  or spec, 3–5 key prompts or moments and real AI mistakes with how they
  were caught. Commit all agent instruction files including this one.
  Never fabricate examples or claim human review.
- Include full source and tests. Verify setup from a fresh checkout.
- Submit a public or private GitHub, GitLab or Bitbucket repository. Private
  repos require access for reviewers named in the invitation.
- Open a feature branch PR into main in the candidate's repository. Leave it
  unmerged. Its description is assessed. Explain changes, decisions, tests
  and limitations.
- The owner must reply with the repository link within three days of receiving
  the invitation email. The PDF alone gives no exact deadline.
- Review against all five scoring areas before submission — solution design,
  decisions and assumptions, implementation quality, testing and AI practice.


# Project context: Motchi website

The shared rules are in [AGENTS.md](AGENTS.md). This file holds the rules that apply only to this project.

## Project

- Public website for Motchi Solutions and its two service branches, Motchi Websites (`/websites`) and Motchi Consulting (`/consulting`). Live at `https://www.motchi.ca`.
- Next.js 16 App Router, React 19, TypeScript 7, Tailwind CSS 4, Biome (lint), Prettier (format), Playwright + axe (browser tests). Node 26 (`.nvmrc`).
- Hosted on Vercel. Contact form sends mail through Brevo and is protected by Turnstile. Vercel Web Analytics runs on Production only.
- Branch model: develop flow. `develop` deploys to Preview, `main` to Production.

## Website standard

The platform rules every Motchi website shares (hosting, SEO, analytics, forms, variable names):

@docs/agents/website-standard.md

Two paths differ here: the site URL and business facts are in `src/lib/config/sites.ts`, and `JsonLd` is in `src/components/ui/json-ld.tsx`.

## Commands

| Task                | Command                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Install             | `npm ci`                                                                                                         |
| Dev server          | `npm run dev`                                                                                                    |
| Lint / format check | `npm run lint`, `npm run format:check`                                                                           |
| Type check          | `npm run typecheck`                                                                                              |
| Unit tests          | `npm test`                                                                                                       |
| Browser tests       | `npm run test:e2e`                                                                                               |
| Build               | `npm run build`                                                                                                  |
| Dependency tracker  | `npm run dependencies:inventory` (this repo's own generator; it also needs a Purpose entry for each new package) |

## Project-specific rules

- Third-party executables and skill helpers follow [docs/AGENT_SECURITY.md](docs/AGENT_SECURITY.md), which is stricter than AGENTS.md. Read it before running any of them.
- The skill tracker is the hand-written [docs/SKILLS.md](docs/SKILLS.md). Update it by hand when skills change.
- Environment variables used here include `BREVO_API_KEY`, `CONTACT_FORM_SECRET`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` and `SITE_URL`. Follow the secrets rules in AGENTS.md. Check that config works through app behavior, such as the contact form showing "Send enquiry" rather than its fallback.
- `.claude/settings.json` denies Claude Code access to secret files, and `.gitignore` ignores them. Keep both lists in step.
- Mock contact delivery in UI and CI tests. Never send real mail as routine QA.
- Inbound links from client sites use `utm_source=<client>&utm_medium=referral&utm_campaign=client-footer`. `src/lib/config/analytics.ts` strips all query strings before sending page views, so these tags are not counted yet. To track them, allow the `utm_*` keys through there and update the privacy policy.
- Keep findings and debt in [docs/AUDIT.md](docs/AUDIT.md).

## Interface rules

Rules for controls, copy, forms, typography, layout and visual checks are in [.claude/rules/interface.md](.claude/rules/interface.md). Claude Code loads them when it works on interface files in `src/`. Read them before you plan or review interface work, and always if your tool does not load them.

## Domain and canonical host

- The canonical origin is `https://www.motchi.ca`, set once in `src/lib/config/sites.ts`. Vercel's domain settings permanently redirect `motchi.ca` to it, keeping the path and query.
- Anything domain-specific uses the www origin: canonical links, `metadataBase`, Open Graph and X images, the sitemap and robots, JSON-LD, email links and images, the contact form's origin check, Turnstile's hostname check, test fixtures, and examples in documentation. Derive URLs from `getSites()` or `sites.ts`; never hard-code a host in components or content.
- Keep host redirects in Vercel's domain settings only. A host rule in `next.config.ts` could loop against them.
- Email addresses stay `@motchi.ca`. Plain-text mentions of the site in prose may say "motchi.ca", because the apex redirects.
- When the domain changes, update `sites.ts`, Vercel's domains, the Turnstile widget's hostnames and Brevo's sender settings together, then run the unit tests and the SEO browser tests.

## Design skills

- Installed skill purposes, modes, provenance, executable helpers, and network capabilities are listed in [docs/SKILLS.md](docs/SKILLS.md). Refresh that document whenever skills are added, removed, replaced, or materially changed.
- Motchi's approved content, original MS/MW/MC vector marks, and palette (#F4F0E6 cream, #5B0202 burgundy, #D4AF7C gold, #171313 charcoal) are the source of truth. Do not invent projects, testimonials, statistics, product availability, or client links.

The order of use for major UI work is in the interface rules above.

- **Modern Web Guidance:** Use only for relevant web-platform questions, through targeted `search` then `retrieve` with the local `.agents/skills/modern-web-guidance/mwg` wrapper; never `npx`/`pnpx modern-web-guidance` or bulk-loading guides. It does not override Next.js docs, Motchi design rules, or verified browser support. The wrapper keeps telemetry disabled and is offline; stop and ask if it ever attempts network access.
- **Unslop:** Use primarily as a final critique/polish pass (its polish mode). Findings do not authorize redesigning approved sections. Preserve Motchi's brand, typography direction, content, palette, and design system; do not adopt its tokens or type where they conflict. Live-site `snapshot.mjs`, story/video generation, image generation, publishing, and external-image workflows need explicit current-task authorization.
- Upstream examples and companion references do not authorize dependency installation or code execution. Follow the security policy, existing Motchi components, and repository interaction contracts.

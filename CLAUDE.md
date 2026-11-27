# Resident Services AI Platform: admin-panel
One of five independent projects: resident-backend, admin-panel, concierge-portal, resident-app, staff-app.
This project talks to the others ONLY through the resident-backend's HTTP contract in docs/api-contract/ (resident-backend owns it).
Spec: docs/PRD.docx. Design + behaviour spec: docs/mockup/resident-services-mockup.html (open in a browser, click Reset) and docs/mockup/screens/.
Visual design: docs/mockup/resident-services-redesign.html and docs/mockup/screens-redesign/*.png (supersede the old mockup for look, layout and screen structure).
Design values: docs/design-tokens.md (never invent colours, fonts or spacing).

## Product rules (PRD §8, §12, §14)
- Role-based access applies to screens AND AI actions. The resident-backend enforces it; apps also hide what a role can't do.
- Agents never approve identity documents, policy exceptions, access outside rules, or money changes; they create an approval for a person.
- Every agent and human action is audited by the resident-backend: who, when, source used, action, outcome.
- Policy answers come only from published policy versions with their source; otherwise hand off to a person.
- Business rules (limits, eligibility, SLAs) live only in the resident-backend. Apps show results; they never recalculate them.
- Residents always have "Talk to a person".

## Reuse rules (inside this project)
1. Before creating a component, widget, hook or helper, search this project's components/ui (web) or lib/widgets (Flutter) and lib/ or core/. Use or extend what exists.
2. Used in 2+ features -> move it to the project-wide folder (components/shared, lib/widgets, core/). Never copy code between features.
3. UI primitives are presentational: props/parameters in, callbacks out, no API calls inside.
4. API types are generated from docs/api-contract/openapi.json. Never hand-write an API type; re-run the sync script instead.
5. Colours, fonts, radii and spacing come only from the tokens file generated from docs/design-tokens.md.
6. Every new reusable component gets an example on the project's component demo page (light + dark) and a test.

## Conventions
- TypeScript strict / Dart with very_good_analysis. One component per file; files kebab-case (TS) or snake_case (Dart).
- Times stored UTC, shown Asia/Dubai. English + Arabic (RTL-safe).
- Copy matches the mockup: sentence case, short, specific, no exclamation marks.
- Each feature ships with tests. One prompt per branch, small commits.

# admin-panel
Next.js 15 (App Router, TypeScript, Tailwind) for property admins, community managers and maintenance supervisors.
Talks to the resident-backend at API_URL (/v1) through the generated client. No business rules here.

## Folder structure
admin-panel/
├── CLAUDE.md  README.md  .env.example (API_URL, SOCKET_URL)  package.json  next.config.ts  tailwind.config.ts
├── docs/                          PRD.docx, mockup/, design-tokens.md, api-contract/ (synced)
├── scripts/sync-api.ts            pnpm api:sync -> docs/api-contract/* + src/lib/api/schema.d.ts
├── deploy/                        ecosystem.config.cjs (PM2), nginx.conf, deploy.sh
├── src/
│   ├── app/
│   │   ├── layout.tsx                    fonts, theme, providers
│   │   ├── (auth)/login/page.tsx
│   │   ├── (dashboard)/layout.tsx        AppShell: sidebar, top bar, property switcher, voice button, mute
│   │   ├── (dashboard)/page.tsx          Dashboard
│   │   ├── (dashboard)/agents/page.tsx   AI Agent Centre
│   │   ├── (dashboard)/approvals/page.tsx
│   │   ├── (dashboard)/maintenance/page.tsx
│   │   ├── (dashboard)/policies/page.tsx, policies/upload/page.tsx, policies/[id]/edit/page.tsx
│   │   ├── (dashboard)/properties/…, residents/…
│   │   ├── (dashboard)/audit/page.tsx
│   │   └── dev/components/page.tsx       component demo page (dev only)
│   ├── components/
│   │   ├── ui/          design-system primitives, one folder each (Component.tsx + Component.test.tsx + index.ts):
│   │   │                button, pill, card, kpi, data-table, agent-trace, chip, input, select, textarea, checkbox,
│   │   │                file-upload, form-field, dialog, confirm-dialog, toast, empty-state, skeleton, banner
│   │   ├── layout/      app-shell, sidebar-nav, top-bar, page-header, property-switcher
│   │   ├── voice/       voice-assistant, mic-button, play-button, mute-toggle
│   │   └── shared/      composites used by 2+ features (role-gate, live-count-badge)
│   ├── features/        one folder per screen area: components/, hooks/, index.ts
│   │                    (dashboard, agents, approvals, maintenance, policies, properties, residents, audit, voice)
│   ├── lib/
│   │   ├── api/         schema.d.ts (generated, never edit), client.ts (openapi-fetch + token refresh)
│   │   ├── socket.ts  auth.ts  query-client.ts  format.ts (Asia/Dubai dates, SLA text)
│   ├── hooks/           use-live-events, use-voice-recorder, use-audio-player, use-mute, use-theme
│   └── styles/          tokens.css (from docs/design-tokens.md, light + dark), globals.css
└── tests/               Playwright

## Project rules
- Pages compose feature components; feature components compose components/ui. No raw HTML styling in features.
- Data with TanStack Query hooks in features/<x>/hooks; socket events invalidate matching queries.
- Server components for static shells, client components for interactive parts.

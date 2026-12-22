# PostDonate

Single-page scrollytelling site for PostDonate Verify. Astro 7 + Tailwind v4 + GSAP (ScrollTrigger, SplitText), deployed to Vercel. Package manager is pnpm.

## Development

When starting the dev server, use background mode with host binding so local proxies can reach it:

```
pnpm exec astro dev --background --host 0.0.0.0
```

Manage the background server with `pnpm exec astro dev stop`, `status`, and `logs`.

`--host` only exposes the app on the VM/LAN. Phones and other machines outside that network need a Vercel preview deployment (below).

Before finishing a change, run:

```
pnpm run format && pnpm run check && pnpm run build
```

Formatting is Prettier with default options plus `prettier-plugin-astro` (2-space indent). Don't hand-tune indentation or add Prettier options; the user also edits in VS Code/Cursor with format-on-save using the same config.

## Git workflow

- Never commit to `main`. Before the first edit of a task, create a branch named `claude/<short-topic>` from an up-to-date `main`.
- One branch per task; commit there and open a PR into `main` when the user asks.
- Commit messages: a short imperative subject line (≤ 72 chars), then a body explaining what changed and why if it isn't obvious.

## Plan before building

Before writing code for a new section, component, or a non-trivial animation change, give the user a short plan (files to add/change, proposed names, scene breakdown) and wait for confirmation. In plan mode, put this in the plan.

## UI preview (remote agents only)

On the user’s local machine, don't deploy previews — they already have localhost / LAN. Deploy one only when running as a **remote agent** (or when the user explicitly asks for a phone preview).

After any visual / layout / motion / styling change in a remote session:

1. Check it yourself first: with the dev server running, load the page in headless Playwright at phone, landscape-phone, and desktop sizes, scroll to the scenes you touched, and look at the screenshots.
2. Deploy a private preview and paste the URL into the chat:

```
pnpm run deploy:preview
```

The URL is the `url` printed at the end. Previews are behind Vercel Authentication, so the user opens them signed in to Vercel; there are no extra credentials to share. A preview is a snapshot of the working tree: re-run after each change. Never run `pnpm run deploy` (production) unless the user asks.

The Vercel CLI needs auth: a `VERCEL_TOKEN`, or in cloud sessions whose proxy injects Vercel credentials, any placeholder value (`VERCEL_TOKEN=dummy pnpm run deploy:preview`).

## Structure

- `src/pages/index.astro` — page shell only: `<head>`, global CSS import, and the ordered list of sections inside `<main>`. No logic.
- Page-private code lives beside its route in an underscore folder, `src/pages/_<route>/` (e.g. `src/pages/_index/`). The `_` prefix keeps Astro from routing it.
  - `sections/` — full-viewport parts of the page (`min-h-svh`), each owning its markup and its animation `<script>`.
  - `components/` — pieces used inside that page's sections.
- `src/components/` — only for components shared by more than one page. Anything used by a single page stays in that page's `_<route>/` folder; promote it here when a second page needs it.
- `src/scripts/` — shared client-side TypeScript helpers.
- Client scripts: one `<script>` per section, kept in that section's `.astro` file (Astro bundles and dedupes these as modules). If a script grows past one screen of shared helpers, or the logic is reused, move the helpers into `src/scripts/` and import them; keep the section's `<script>` to wiring elements to timelines. Use `<script is:inline>` only for something that must run before render, which is rare.
- `src/styles/global.css` — Tailwind `@theme` tokens (colours, fonts, animations) and `@utility` classes. Add new design tokens here; don't inline hex values or font stacks.
- `public/assets/<feature>/` — static SVGs and images.
- Import via the `@/` alias (`@/pages/_index/...`, `@/scripts/...`), not relative `../` paths.

## Naming

- Use PascalCase for component identifiers.
- Use kebab-case for component filenames.
- Sections and components use playful portmanteau names (`receiptory`, `tracktory`, `footery`, `figureceipt`). Follow the style for new ones: suggest a name (or a couple of options) and have the user confirm or edit it before creating the file. Don't fall back to a generic name like `how-it-works`.
- A section's scenes are ids `#<section>-<n>` (`#receiptory-1`, `#receiptory-2`, …).
- ScrollTrigger ids: `<section>-<n>-<thing>[-in|-out]` (e.g. `receiptory-2-copy-in`).

## Markup and styling

- Semantic HTML: `hgroup`, `dl/dt/dd`, `figure`, `header/footer`; give each section an `sr-only` heading.
- Prefer Tailwind child variants (`*:px-3`, `[&>dd]:text-right`) over repeating classes on every child.
- Mobile-first copy; use `<br class="hidden sm:block" />` for desktop-only line breaks.
- Script hooks are ids or `data-*` attributes (`data-receipt-row="donation"`), never Tailwind classes.
- Layout values computed in JS are handed to CSS via custom properties (e.g. `--receipt-collapsed-h`), consumed with arbitrary values like `gap-y-[length:var(--receipt-collapsed-h,0px)]`.

## Motion (GSAP)

See `src/pages/_index/sections/receiptory.astro` as the reference implementation.

- Animation code goes in the section's own `<script>`, inside `gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", …)` wrapping a `gsap.context`, and returns `() => ctx.revert()`.
- Initial hidden states are set in CSS with `motion-safe:` (`motion-safe:opacity-0`, `motion-safe:h-0`) so reduced-motion users get the final, readable layout.
- Select elements with `$()` from `@/scripts/utilities` — it throws on missing elements. Pass a minimum count (`$(sel, 2)`) when expecting several.
- Layout-dependent values (positions, `start`/`end`, `y`) must be functions, with `invalidateOnRefresh: true` on the trigger.
- Pinned copy and word-by-word copy fades use `pinCopy` and `wordFade` from `@/scripts/copy-motion` (`pinSpacing: false`, scrubbed `autoAlpha` stagger). A `wordFade` line is scrubbed on both sides or played (`scrub: false`) on both sides, never mixed: a played and a scrubbed tween on the same words overwrite each other (#24). Write a custom `SplitText.create` only when the fade isn't a plain in/out; return an animation from `onSplit` only when it is one scrubbed timeline, never a timeline wrapping tweens that carry their own ScrollTriggers.
- When a measurement is only valid at a certain scroll/state, say so in a comment (see `belowTrackableY`, `measureQrSvgRest`).
- Keep `// markers: import.meta.env.DEV` lines commented out in committed code.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

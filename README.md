# Postdonate

Postdonate is an Astro application styled with Tailwind CSS and deployed to
Vercel.

## Development

```sh
pnpm install --frozen-lockfile
pnpm exec astro dev --background
pnpm exec astro dev status
pnpm exec astro dev logs
pnpm exec astro dev stop
```

## Validation

```sh
pnpm run check
pnpm run build
```

## Deployment

The production domain is `postdonate.com` (set as `site` in `astro.config.mjs`).
`postdonate.vercel.app` serves the same production deployment.

The Vercel project is `postdonate`. The CLI needs a Vercel login (`pnpm exec vercel login`)
or a `VERCEL_TOKEN` in the environment.

```sh
pnpm run deploy:preview # private preview URL, for review
pnpm run deploy         # production
```

Preview deployments are behind Vercel Authentication: only signed-in members of
the Vercel team can open them. Production is public.

## Licence

The code is available under the [MIT Licence](LICENSE).

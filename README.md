# DonAid

DonAid is an Astro application styled with Tailwind CSS and deployed to
Cloudflare Workers.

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
pnpm run deploy:dry-run
```

## Deployment

```sh
pnpm run deploy
```

## Development

When starting the dev server, use background mode with host binding so local proxies can reach it:

```
astro dev --background --host 0.0.0.0
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

`--host` only exposes the app on the VM/LAN. Phones and other machines outside that network still need the preview tunnel below.

## UI preview (required after UI changes)

After any visual / layout / motion / styling change (or when the user asks to see the UI), expose a **password-gated public preview** and share the URL + credentials in the reply. Do not stop at localhost-only screenshots when a phone or remote check is useful.

Run:

```
./scripts/preview-tunnel.sh
```

That script:

1. Starts `astro dev --background --host 0.0.0.0` if needed
2. Puts a basic-auth reverse proxy in front of the dev server (`scripts/preview-auth-proxy.mjs`)
3. Opens a Cloudflare quick tunnel (`*.trycloudflare.com`)
4. Prints `URL`, `User`, and `Pass`

Paste those three values into the chat so the user can open the preview on their phone. Re-run the script after the tunnel dies or credentials are lost. Stop with `tmux kill-session -t preview-tunnel`.

Quick tunnels are temporary (no uptime guarantee). Fine for review; not a substitute for deploy.

## Naming

- Use PascalCase for component identifiers.
- Use kebab-case for component filenames.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

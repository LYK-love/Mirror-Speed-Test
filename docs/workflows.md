# Workflows

## Development

```bash
cd /mnt/agents/output/app
npm install
npm run dev
```

The Vite dev server starts at `http://localhost:5173`.

## Build

```bash
npm run build
```

Outputs static assets to `dist/`. The build is a static site that can be served by any web server or CDN.

## Test

```bash
npm run test
```

Runs Vitest unit tests for the speed test utilities and mirror registry helpers.

## Lint

```bash
npm run lint
```

Runs ESLint over the TypeScript/React source.

## Adding a New Mirror

1. Open `src/lib/mirrors.ts`.
2. Append a new `Mirror` object to the `MIRRORS` array.
3. Provide a unique `id`, human-readable `name`, `region`, `category`, and a `testUrl` that returns a small file quickly.
4. Rebuild and verify the mirror appears in the correct tool tab.

## Adding a New Tool Category

1. Add a new `MirrorCategory` value in `src/lib/mirrors.ts`.
2. Assign `category` to relevant mirrors.
3. Add a tab label and filter value in `src/pages/Home.tsx`.

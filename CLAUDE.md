# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`better-optional` — small zero-runtime-dep TypeScript library: Java-style `Optional` with async variants (`mapAsync`, `filterAsync`, `ifPresentAsync`, ...). Published to npm.

## Commands

Package manager: pnpm. Node >= 20 (`.nvmrc`).

```sh
pnpm test                                  # vitest (watch mode)
pnpm vitest run                            # single run
pnpm vitest run lib/core/optional.test.ts  # one file
pnpm vitest run -t "orElse"                # tests matching name
pnpm lint / pnpm lint:fix                  # oxlint (import/promise/node plugins, default rules)
pnpm build                                 # tsc typecheck + vite lib build + dist smoke test
pnpm treecheck                             # build + verify tree-shakeable (agadoo)
pnpm cs                                    # add a changeset
```

Pre-commit hook runs `pretty-quick --staged` (prettier only, no lint). CI (`.github/workflows/ci.yml`) runs lint, tests and build on pushes to `main` and on PRs.

## Architecture

- `lib/better-optional.ts` — public entry (default + named `Optional`, types `OptionalType`, `OptionalValue`).
- `lib/core/index.ts` — `Optional` factory object: `of` (throws on null/undefined), `ofNullish`, `ofNullable` (throws on undefined), `ofUndefinable` (throws on null), `empty`.
- `lib/core/optional.ts` — `OptionalValue<T>` type (API contract + TSDoc) and `optionalFunc(value)`, which builds a plain closure object (no class). Presence means not `null`/`undefined` (falsy values like `0` are present). Empty state is the shared singleton `emptyOptional`, cast to `OptionalValue<R>` wherever a method short-circuits. `toString()` yields `Optional[value]` / `Optional.empty`.
- Adding a method means: add it to the `OptionalValue` type in `optional.ts`, implement it in `optionalFunc`'s returned object, add tests in `lib/core/optional.test.ts` for both the present and empty cases.
- Imports use explicit `.ts` extensions (`allowImportingTsExtensions`, `moduleResolution: NodeNext`).
- `only-types` is a dev dependency used for type aliases only (`Optional`, `TOrNull`, `SimpleFunction`, ...). The dts build inlines them (`bundledPackages`), so the published package has no dependencies of any kind.

## Build output

`vite.config.ts` builds `dist/better-optional.{js,umd.cjs}` plus one rolled-up `better-optional.d.ts` (vite-plugin-dts, `rollupTypes`). UMD must stay `.cjs`: the package is `"type": "module"`, so a `.js` UMD loads as ESM and `require()` returns `{}`. `better-optional/nodeps` is a deprecated alias exported to the same files.

`pnpm build` ends with `tooling/smoke-dist.mjs`, which imports and requires every `exports` entry and exercises the API. Keep `exports` paths and that script in sync.

## Release

npm only, via changesets + GitHub release (`.github/workflows/release.yml`, same setup as only-utils/only-types):

1. Add a changeset (`pnpm cs`) with each user-facing change.
2. Push to `main` → workflow opens/updates a "Version Packages" PR (runs `pnpm cs:version`).
3. Merge that PR → workflow tags `v<version>`.
4. Publish a GitHub release from that tag → workflow checks tag == `v` + `package.json` version, builds, `npm publish` via npm trusted publishing (OIDC). Prereleases go to the `next` dist-tag.

Don't publish from a local machine.

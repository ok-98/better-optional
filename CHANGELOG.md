# better-optional

## 1.2.2

### Patch Changes

- 20a4a27: Fix CommonJS entry: the UMD build is now `.umd.cjs`, so `require('better-optional')` works (it returned an empty object because the package is `"type": "module"`). Add `types` to `exports` so `better-optional/nodeps` has type declarations. Stop shipping a stray `vite.svg` in `dist`.

  Type declarations are now a single bundled `.d.ts` with the `only-types` types inlined, so `only-types` is no longer a peer dependency. `better-optional/nodeps` is deprecated: it now resolves to the same files as `better-optional` (they were already identical, as `only-types` is types-only); import `better-optional` instead.

## 1.2.1

### Patch Changes

- minor type fixes

## 1.2.0

### Minor Changes

- removed jsr

## 1.1.0

### Minor Changes

- jsr support

## 1.0.5

### Patch Changes

- bundle optimization

## 1.0.4

### Patch Changes

- minimized bundle size

## 1.0.3

### Patch Changes

- better error-handling

## 1.0.2

### Patch Changes

- minimized bundle size

## 1.0.1

### Patch Changes

- added type export for OptionalValue

## 1.0.0

### Major Changes

- release 1.0

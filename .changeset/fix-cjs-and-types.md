---
'better-optional': patch
---

Fix CommonJS entry: the UMD build is now `.umd.cjs`, so `require('better-optional')` works (it returned an empty object because the package is `"type": "module"`). Add `types` to `exports` so `better-optional/nodeps` has type declarations. Stop shipping a stray `vite.svg` in `dist`.

Type declarations are now a single bundled `.d.ts` with the `only-types` types inlined, so `only-types` is no longer a peer dependency. `better-optional/nodeps` is deprecated: it now resolves to the same files as `better-optional` (they were already identical, as `only-types` is types-only); import `better-optional` instead.

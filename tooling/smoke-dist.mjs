// Loads the built package the way consumers do (ESM import + CJS require, both
// entry points) and checks the API actually works. Runs as part of `pnpm build`.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');

for (const [entry, paths] of Object.entries(pkg.exports)) {
  const esm = await import(new URL(`../${paths.import}`, import.meta.url));
  const cjs = require(`../${paths.require}`);

  for (const [kind, lib] of [
    ['esm', esm],
    ['cjs', cjs],
  ]) {
    const label = `${entry} ${kind}`;
    assert.equal(lib.default, lib.Optional, `${label}: default export`);
    const { Optional } = lib;
    assert.equal(String(Optional.of(1)), 'Optional[1]', `${label}: of`);
    assert.equal(Optional.empty().isEmpty(), true, `${label}: empty`);
    assert.equal(
      Optional.ofNullish(null)
        .map((x) => x + 1)
        .orElse(0),
      0,
      `${label}: map on empty`,
    );
    assert.equal(
      (await Optional.of(2).mapAsync(async (x) => x * 2)).get(),
      4,
      `${label}: mapAsync`,
    );
  }
}
console.log('dist smoke test passed');

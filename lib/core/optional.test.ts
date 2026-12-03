import { describe, expect, it, vi } from 'vitest';
import { emptyOptional, optionalFunc } from './optional.ts';

const value = 'Hello, World!';
const present = () => optionalFunc(value);
const empty = () => optionalFunc<string | null>(null);

describe('optionalFunc with a value', () => {
  it('exposes the value', () => {
    const optional = present();

    expect(optional.get()).toBe(value);
    expect(optional.isPresent()).toBe(true);
    expect(optional.isEmpty()).toBe(false);
    expect(optional.orElse('Default')).toBe(value);
    expect(optional.orElseGet(() => 'Default')).toBe(value);
    expect(optional.orElseThrow(new Error('Error'))).toBe(value);
    expect(optional.or(optionalFunc(1))).toBe(optional);
  });

  it('does not call fallbacks', async () => {
    const supplier = vi.fn(() => 'Default');
    const asyncSupplier = vi.fn(async () => 'Default');

    present().orElseGet(supplier);
    await expect(present().orElseGetAsync(asyncSupplier)).resolves.toBe(value);
    expect(supplier).not.toHaveBeenCalled();
    expect(asyncSupplier).not.toHaveBeenCalled();
  });

  it('maps and flat-maps', async () => {
    const optional = present();

    expect(optional.map((v) => v.length).get()).toBe(value.length);
    expect(optional.map(() => null).isEmpty()).toBe(true);
    expect(optional.flatMap((v) => optionalFunc(v.length)).get()).toBe(
      value.length,
    );
    expect((await optional.mapAsync(async (v) => v.length)).get()).toBe(
      value.length,
    );
    expect(
      (await optional.flatMapAsync(async (v) => optionalFunc(v.length))).get(),
    ).toBe(value.length);
  });

  it('filters', async () => {
    const optional = present();

    expect(optional.filter((v) => v.length > 5)).toBe(optional);
    expect(optional.filter((v) => v.length > 50).isEmpty()).toBe(true);
    expect(await optional.filterAsync(async (v) => v.length > 5)).toBe(
      optional,
    );
    expect(
      (await optional.filterAsync(async (v) => v.length > 50)).isEmpty(),
    ).toBe(true);
  });

  it('runs present callbacks', async () => {
    const callback = vi.fn();
    const emptyAction = vi.fn();

    present().ifPresent(callback);
    await present().ifPresentAsync(async (v) => callback(v));
    present().ifPresentOrElse(callback, emptyAction);
    await present().ifPresentOrElseAsync(
      async (v) => callback(v),
      async () => emptyAction(),
    );

    expect(callback).toHaveBeenCalledTimes(4);
    expect(callback).toHaveBeenCalledWith(value);
    expect(emptyAction).not.toHaveBeenCalled();
  });

  it('stringifies', () => {
    expect(present().toString()).toBe(`Optional[${value}]`);
    expect(`${optionalFunc(1)}`).toBe('Optional[1]');
    expect(optionalFunc(1234.5).toLocaleString()).toBe(
      `Optional[${(1234.5).toLocaleString()}]`,
    );
  });

  it('treats falsy non-nullish values as present', () => {
    for (const falsy of [0, '', false, Number.NaN]) {
      expect(optionalFunc(falsy).isPresent()).toBe(true);
    }
  });
});

describe('optionalFunc without a value', () => {
  it('reports emptiness and falls back', async () => {
    const optional = empty();

    expect(optional.isEmpty()).toBe(true);
    expect(optional.isPresent()).toBe(false);
    expect(optional.orElse(undefined)).toBeUndefined();
    expect(optional.orElseGet(() => 'Default')).toBe('Default');
    await expect(optional.orElseGetAsync(async () => 'Default')).resolves.toBe(
      'Default',
    );
    const other = optionalFunc(1);
    expect(optional.or(other)).toBe(other);
    expect(optionalFunc(undefined).isEmpty()).toBe(true);
  });

  it('throws on get and orElseThrow', () => {
    const error = new Error('custom');

    expect(() => empty().get()).toThrow('Value is not present');
    expect(() => empty().orElseThrow(error)).toThrow(error);
  });

  it('returns the shared empty optional without calling mappers', async () => {
    const mapper = vi.fn();
    const optional = empty();

    expect(optional.map(mapper)).toBe(emptyOptional);
    expect(optional.flatMap(mapper)).toBe(emptyOptional);
    expect(optional.filter(mapper)).toBe(emptyOptional);
    expect(await optional.mapAsync(mapper)).toBe(emptyOptional);
    expect(await optional.flatMapAsync(mapper)).toBe(emptyOptional);
    expect(await optional.filterAsync(mapper)).toBe(emptyOptional);
    expect(mapper).not.toHaveBeenCalled();
  });

  it('runs empty actions only', async () => {
    const callback = vi.fn();
    const emptyAction = vi.fn();

    empty().ifPresent(callback);
    await empty().ifPresentAsync(callback);
    empty().ifPresentOrElse(callback, emptyAction);
    await empty().ifPresentOrElseAsync(callback, async () => emptyAction());

    expect(callback).not.toHaveBeenCalled();
    expect(emptyAction).toHaveBeenCalledTimes(2);
  });

  it('stringifies', () => {
    expect(empty().toString()).toBe('Optional.empty');
    expect(empty().toLocaleString()).toBe('Optional.empty');
  });
});

import assert from 'node:assert/strict';
import { describe, test, mock } from 'node:test';

// Results
import { OkResult } from '../src/results/ok-result';
import { ErrorResult } from '../src/results/error-result';

// Error Result Details
import { TechnicalErrorResultDetails } from '../src/results/error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from '../src/results/error-result-details/user-error-result-details';

// Factories
import { ResultFactory } from '../src/results/result.factory';

describe('OkResult', () => {
  test('success returns a OkResult with correct discriminants and value', () => {
    const payload = { stuff: 'we have stuff' };
    const res = ResultFactory.ok(payload);

    assert.ok(res instanceof OkResult);
    assert.equal(res.isOk, true);
    assert.equal(res.isError, false);
    assert.equal(res.discriminantTag, 'OkResult');
    assert.equal(res.errorDetails, undefined);
    assert.deepEqual(res.value, payload);
  });

  test('tap calls onOk and returns the original instance', () => {
    const res = ResultFactory.ok({ a: 1 });
    const onOk = mock.fn(() => undefined);

    const out = res.tap(onOk);

    assert.equal(onOk.mock.calls.length, 1);
    const call = onOk.mock.calls[0];
    assert.ok(call);
    assert.deepEqual(call.arguments, [{ a: 1 }]);
    assert.equal(out, res);
  });

  test('tapAsync calls onOk and resolves to the original instance', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const onOk = mock.fn(async () => undefined);

    const out = await res.tapAsync(onOk);

    assert.equal(onOk.mock.calls.length, 1);
    const call = onOk.mock.calls[0];
    assert.ok(call);
    assert.deepEqual(call.arguments, [{ a: 1 }]);
    assert.equal(out, res);
  });

  test('tapError on ok result does not call onError and returns the original instance', () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(() => undefined);

    const out = res.tapError(onError);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapErrorAsync on ok result does not call onError and resolves to the original instance', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(async () => undefined);

    const out = await res.tapErrorAsync(onError);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('mapNoCatch returns a OkResult with mapped value', () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = res.mapNoCatch((v) => (v.a + 1).toString());

    assert.ok(mapped instanceof OkResult);
    assert.equal(mapped.isOk, true);
    assert.equal(mapped.discriminantTag, 'OkResult');
    assert.equal(mapped.value, '2');
  });

  test('mapNoCatchAsync returns a OkResult with mapped value', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = await res.mapNoCatchAsync(async (v) => (v.a + 1).toString());

    assert.ok(mapped instanceof OkResult);
    assert.equal(mapped.isOk, true);
    assert.equal(mapped.discriminantTag, 'OkResult');
    assert.equal(mapped.value, '2');
  });

  test('mapNoCatch propagates errors thrown by the mapper function', () => {
    const res = ResultFactory.ok(1);
    assert.throws(() => res.mapNoCatch(() => {
      throw new Error('boom');
    }), Error);
  });

  test('mapNoCatchAsync propagates errors thrown by the mapper function', async () => {
    const res = ResultFactory.ok(1);
    await assert.rejects(
      () => res.mapNoCatchAsync(async () => {
        throw new Error('boom');
      }),
      Error,
    );
  });

  test('mapCatchDefault returns OkResult when mapper succeeds', () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = res.mapCatchDefault({ context: ['mapCatchDefault'] }, (v) => (v.a + 1).toString());

    assert.ok(mapped instanceof OkResult);
    assert.equal(mapped.value, '2');
  });

  test('mapCatchDefaultAsync returns OkResult when mapper succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = await res.mapCatchDefaultAsync({ context: ['mapCatchDefaultAsync'] }, async (v) => (v.a + 1).toString());

    assert.ok(mapped instanceof OkResult);
    assert.equal(mapped.value, '2');
  });

  test('mapCatchDefault returns TechnicalErrorResult when mapper throws', () => {
    const res = ResultFactory.ok(1);
    const out = res.mapCatchDefault(
      { context: ['mapCatchDefault'] },
      () => {
        throw new Error('boom');
      },
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('mapCatchDefaultAsync returns TechnicalErrorResult when mapper throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.mapCatchDefaultAsync(
      { context: ['mapCatchDefaultAsync'] },
      async () => {
        throw new Error('boom');
      },
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('mapCatch returns OkResult when mapper succeeds', () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = res.mapCatch(
      (v) => (v.a + 1).toString(),
      () => ResultFactory.userError({ context: ['mapCatch'], log: false }, 'UE', 'unreachable'),
    );

    assert.ok(mapped instanceof OkResult);
    assert.equal(mapped.value, '2');
  });

  test('mapCatchAsync returns OkResult when mapper succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = await res.mapCatchAsync(
      async (v) => (v.a + 1).toString(),
      () => ResultFactory.userError({ context: ['mapCatchAsync'], log: false }, 'UE', 'unreachable'),
    );

    assert.ok(mapped instanceof OkResult);
    assert.equal(mapped.value, '2');
  });

  test('mapCatch returns ErrorResult from errorResultFactory when mapper throws', () => {
    const res = ResultFactory.ok(1);
    const out = res.mapCatch(
      () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['mapCatch'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapCatchAsync returns ErrorResult from errorResultFactory when mapper throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.mapCatchAsync(
      async () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['mapCatchAsync'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('andThenNoCatch on success calls the function and returns its result', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn((n: number) => ResultFactory.ok(n + 1));
    const next = res.andThenNoCatch(fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof OkResult);
    assert.equal(next.value, 2);
  });

  test('andThenNoCatchAsync on success calls the function and returns its result', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async (n: number) => ResultFactory.ok(n + 1));
    const next = await res.andThenNoCatchAsync(fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof OkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatchDefault returns OkResult when function succeeds', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn((n: number) => ResultFactory.ok(n + 1));
    const next = res.andThenCatchDefault({ context: ['andThenCatchDefault'] }, fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof OkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatchDefaultAsync returns OkResult when function succeeds', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async (n: number) => ResultFactory.ok(n + 1));
    const next = await res.andThenCatchDefaultAsync({ context: ['andThenCatchDefaultAsync'] }, fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof OkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatchDefault returns TechnicalErrorResult when function throws', () => {
    const res = ResultFactory.ok(1);
    const out = res.andThenCatchDefault(
      { context: ['andThenCatchDefault'] },
      () => {
        throw new Error('boom');
      },
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('andThenCatchDefaultAsync returns TechnicalErrorResult when function throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.andThenCatchDefaultAsync(
      { context: ['andThenCatchDefaultAsync'] },
      async () => {
        throw new Error('boom');
      },
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('andThenCatch returns OkResult when function succeeds', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn((n: number) => ResultFactory.ok(n + 1));
    const next = res.andThenCatch(
      fn,
      () => ResultFactory.userError({ context: ['andThenCatch'], log: false }, 'UE', 'unreachable'),
    );

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof OkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatchAsync returns OkResult when function succeeds', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async (n: number) => ResultFactory.ok(n + 1));
    const next = await res.andThenCatchAsync(
      fn,
      () => ResultFactory.userError({ context: ['andThenCatchAsync'], log: false }, 'UE', 'unreachable'),
    );

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof OkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatch returns ErrorResult from errorResultFactory when function throws', () => {
    const res = ResultFactory.ok(1);
    const out = res.andThenCatch(
      () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['andThenCatch'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('andThenCatchAsync returns ErrorResult from errorResultFactory when function throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.andThenCatchAsync(
      async () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['andThenCatchAsync'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof ErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('orElseNoCatch on success returns the original ok result and does not call the function', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(() => {
      throw new Error('should not be called');
    });
    const out = res.orElseNoCatch(fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 1);
  });

  test('orElseNoCatchAsync on success returns the original ok result and does not call the function', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async () => {
      throw new Error('should not be called');
    });
    const out = await res.orElseNoCatchAsync(fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 1);
  });

  test('orElseCatchDefault on success returns the original ok result and does not call the function', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(() => {
      throw new Error('should not be called');
    });
    const out = res.orElseCatchDefault({ context: ['orElseCatchDefault'] }, fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 1);
  });

  test('orElseCatchDefaultAsync on success returns the original ok result and does not call the function', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async () => {
      throw new Error('should not be called');
    });
    const out = await res.orElseCatchDefaultAsync({ context: ['orElseCatchDefaultAsync'] }, fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 1);
  });

  test('orElseCatch on success returns the original ok result and does not call the function', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(() => {
      throw new Error('should not be called');
    });
    const out = res.orElseCatch(
      fn,
      () => ResultFactory.userError({ context: ['orElseCatch'], log: false }, 'UE', 'unreachable'),
    );

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 1);
  });

  test('orElseCatchAsync on success returns the original ok result and does not call the function', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async () => {
      throw new Error('should not be called');
    });
    const out = await res.orElseCatchAsync(
      fn,
      () => ResultFactory.userError({ context: ['orElseCatchAsync'], log: false }, 'UE', 'unreachable'),
    );

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 1);
  });

  test('mapError on success returns the same ok instance and does not call the mapper', () => {
    const res = ResultFactory.ok(1);
    const mapper = mock.fn(() => {
      throw new Error('should not be called');
    });

    const out = res.mapError(mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 1);
  });

  test('foldNoCatch calls onOk and returns its result', () => {
    const res = ResultFactory.ok({ a: 1 });

    const output = res.foldNoCatch(
      (value) => value.a + 1,
      () => -1,
    );

    assert.equal(output, 2);
  });

  test('foldNoCatchAsync calls onOk and returns its result', async () => {
    const res = ResultFactory.ok({ a: 1 });

    const output = await res.foldNoCatchAsync(
      async (value) => value.a + 1,
      async () => -1,
    );

    assert.equal(output, 2);
  });

  test('foldCatchDefault returns ok handler result when ok handler succeeds', () => {
    const res = ResultFactory.ok({ a: 1 });
    const output = res.foldCatchDefault(
      { context: ['foldCatchDefault'] },
      (value) => value.a + 1,
      () => -1,
    );
    assert.equal(output, 2);
  });

  test('foldCatchDefaultAsync returns ok handler result when ok handler succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const output = await res.foldCatchDefaultAsync(
      { context: ['foldCatchDefaultAsync'] },
      async (value) => value.a + 1,
      async () => -1,
    );
    assert.equal(output, 2);
  });

  test('foldCatch returns ok handler result when ok handler succeeds', () => {
    const res = ResultFactory.ok({ a: 1 });
    const output = res.foldCatch(
      (value) => value.a + 1,
      () => ResultFactory.userError({ context: ['foldCatch'], log: false }, 'UE', 'unreachable'),
      () => -1,
    );
    assert.equal(output, 2);
  });

  test('foldCatchAsync returns ok handler result when ok handler succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const output = await res.foldCatchAsync(
      async (value) => value.a + 1,
      () => ResultFactory.userError({ context: ['foldCatchAsync'], log: false }, 'UE', 'unreachable'),
      async () => -1,
    );
    assert.equal(output, 2);
  });

  test('matchNoCatch calls ok handler and returns its result', () => {
    const res = ResultFactory.ok({ a: 1 });

    const output = res.matchNoCatch({
      ok: (value) => value.a + 1,
      error: () => -1,
    });

    assert.equal(output, 2);
  });

  test('matchCatchDefault returns TechnicalErrorResult when ok handler throws', () => {
    const res = ResultFactory.ok(42);

    const output = res.matchCatchDefault(
      { context: ['matchCatchDefault'] },
      {
        ok: () => {
          throw new Error('boom');
        },
        error: () => 'unreachable',
      },
    );

    assert.ok(output instanceof ErrorResult);
    assert.ok(output.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('matchCatchDefaultAsync returns TechnicalErrorResult when ok handler throws', async () => {
    const res = ResultFactory.ok(42);

    const output = await res.matchCatchDefaultAsync(
      { context: ['matchCatchDefaultAsync'] },
      {
        ok: async () => {
          throw new Error('boom');
        },
        error: async () => 'unreachable',
      },
    );

    assert.ok(output instanceof ErrorResult);
    assert.ok(output.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('matchCatch returns ErrorResult from okErrorResultFactory when ok handler throws', () => {
    const res = ResultFactory.ok(42);

    const output = res.matchCatch({
      ok: () => {
        throw new Error('boom');
      },
      okErrorResultFactory: (err) => ResultFactory.userError({ context: ['matchCatch'], log: false }, 'UE', String(err)),
      error: () => 'unreachable',
    });

    assert.ok(output instanceof ErrorResult);
    assert.ok(output.errorDetails instanceof UserErrorResultDetails);
  });

  test('matchCatchAsync returns ErrorResult from okErrorResultFactory when ok handler throws', async () => {
    const res = ResultFactory.ok(42);

    const output = await res.matchCatchAsync({
      ok: async () => {
        throw new Error('boom');
      },
      okErrorResultFactory: (err) => ResultFactory.userError({ context: ['matchCatchAsync'], log: false }, 'UE', String(err)),
      error: async () => 'unreachable',
    });

    assert.ok(output instanceof ErrorResult);
    assert.ok(output.errorDetails instanceof UserErrorResultDetails);
  });

  test('chaining works (sync only)', () => {
    const r = ResultFactory.ok('41')
      .mapNoCatch((s) => Number.parseInt(s, 10))
      .andThenNoCatch((n) => ResultFactory.ok(n + 1))
      .mapNoCatch((n) => n + 1);

    assert.ok(r instanceof OkResult);
    assert.equal(r.value, 43);
  });

  test('chaining works (async only)', async () => {
    const r = await ResultFactory.ok(1)
      .mapNoCatchAsync(async (n) => n + 1)
      .andThenNoCatchAsync(async (n) => ResultFactory.ok(n + 1))
      .mapNoCatchAsync(async (n) => n + 1);

    assert.ok(r instanceof OkResult);
    assert.equal(r.value, 4);
  });

  test('chaining works (mixed sync and async)', async () => {
    const r1 = ResultFactory.ok(1).mapNoCatch((n) => n + 1);
    const r2 = await r1.andThenNoCatchAsync(async (n) => ResultFactory.ok(n * 2));
    const r3 = r2.mapNoCatch((n) => n + 1);

    assert.ok(r3 instanceof OkResult);
    assert.equal(r3.value, 5);
  });

  test('valueOrThrow returns unwrapped value', () => {
    const res = ResultFactory.ok(41);
    const v = res.valueOrThrow(() => new Error('unreachable')) + 1;
    assert.equal(v, 42);
  });

  test('valueOrThrow does not call error factory on ok results', () => {
    const res = ResultFactory.ok('x');
    const v = res.valueOrThrow(() => new Error('should not be used')) + 'y';
    assert.equal(v, 'xy');
  });

  test('valueOrNull / valueOrUndefined / valueOrDefault / valueOrElse return the unwrapped ok value', () => {
    const res = ResultFactory.ok(42);

    assert.equal(res.valueOrNull(), 42);
    assert.equal(res.valueOrUndefined(), 42);
    assert.equal(res.valueOrDefault(0), 42);
    assert.equal(res.valueOrElse(() => 0), 42);
  });

  test('errorDetailsOrNull / errorDetailsOrUndefined / errorDetailsOrDefault / errorDetailsOrElse behave as ok result', () => {
    const res = ResultFactory.ok(42);

    assert.equal(res.errorDetailsOrNull(), null);
    assert.equal(res.errorDetailsOrUndefined(), undefined);
    assert.equal(res.errorDetailsOrDefault('x'), 'x');
    assert.equal(res.errorDetailsOrElse(() => 'fallback'), 'fallback');
  });

  test('errorDetailsOrThrow throws the Error created by the provided factory for ok results', () => {
    const res = ResultFactory.ok(42);
    const errorFactory = mock.fn(() => new Error('Expected error'));

    assert.throws(
      () => res.errorDetailsOrThrow(errorFactory),
      (thrown: unknown) => {
        assert.ok(thrown instanceof Error);
        assert.equal(thrown.message, 'Expected error');
        return true;
      },
    );
    assert.equal(errorFactory.mock.calls.length, 1);
  });

  test('toTuple returns [value, undefined] for ok results', () => {
    const res = ResultFactory.ok(42);
    const tuple = res.toTuple();
    assert.deepEqual(tuple, [42, undefined]);
  });

  test('toVoidResult returns OkResult<void> with undefined value', () => {
    const res = ResultFactory.ok('value');
    const voidRes = res.toVoidResult();

    assert.ok(voidRes instanceof OkResult);
    assert.equal(voidRes.isOk, true);
    assert.equal(voidRes.discriminantTag, 'OkResult');
    assert.equal(voidRes.value, undefined);
  });
});

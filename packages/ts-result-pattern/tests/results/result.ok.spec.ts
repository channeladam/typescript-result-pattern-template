import assert from 'node:assert/strict';

import { describe, test, mock, beforeEach, afterEach, type Mock } from 'node:test';

// Results
import { AbstractOkResult } from '../../src/results/abstract-ok-result';
import { AbstractErrorResult } from '../../src/results/abstract-error-result';
import type { AllErrorResultDetails } from '../../src/results/result.types';

// Error Result Details
import { TechnicalErrorResultDetails, UserErrorResultDetails } from '../fixtures/error-result-details';

// Factories
import { TestResultFactory as ResultFactory } from '../fixtures/test-result-factory';
import { configureTestResultConstructors } from '../fixtures/test-results-like-promise';

let errorSpy: Mock<(typeof console)['error']>;

beforeEach(() => {
  configureTestResultConstructors();
  errorSpy = mock.method(console, 'error', () => undefined);
});

afterEach(() => {
  mock.restoreAll();
});

describe('OkResult', () => {
  test('success returns a OkResult with correct discriminants and value', () => {
    const payload = { stuff: 'we have stuff' };
    const res = ResultFactory.ok(payload);

    assert.ok(res instanceof AbstractOkResult);
    assert.equal(res.isOk, true);
    assert.equal(res.isError, false);
    assert.equal(res.discriminantTag, 'OkResult');
    assert.equal(res.errorDetails, undefined);
    assert.deepEqual(res.value, payload);
  });

  const logProperties = { context: ['OkResult'] };

  test('tapNoCatch calls onOk and returns the original instance', () => {
    const res = ResultFactory.ok({ a: 1 });
    const onOk = mock.fn(() => undefined);

    const out = res.tapNoCatch(onOk);

    assert.equal(onOk.mock.calls.length, 1);
    const call = onOk.mock.calls[0];
    assert.ok(call);
    assert.deepEqual(call.arguments, [{ a: 1 }]);
    assert.equal(out, res);
  });

  test('tapNoCatch calls onOk and resolves to the original instance', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const onOk = mock.fn(async () => undefined);

    const out = await res.tapNoCatch(onOk);

    assert.equal(onOk.mock.calls.length, 1);
    const call = onOk.mock.calls[0];
    assert.ok(call);
    assert.deepEqual(call.arguments, [{ a: 1 }]);
    assert.equal(out, res);
  });

  test('tapCatchDefault returns original instance when onOk succeeds', () => {
    const res = ResultFactory.ok(1);
    const onOk = mock.fn(() => undefined);

    const out = res.tapCatchDefault(logProperties, onOk);

    assert.equal(onOk.mock.calls.length, 1);
    assert.equal(out, res);
  });

  test('tapCatchDefault returns original instance when onOk succeeds asynchronously', async () => {
    const res = ResultFactory.ok(1);
    const onOk = mock.fn(async () => undefined);

    const out = await res.tapCatchDefault(logProperties, onOk);

    assert.equal(onOk.mock.calls.length, 1);
    assert.equal(out, res);
  });

  test('tapCatchDefault returns TechnicalErrorResult when onOk throws', () => {
    const res = ResultFactory.ok(1);
    const out = res.tapCatchDefault(logProperties, () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('tapCatchDefault returns TechnicalErrorResult when onOk rejects', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.tapCatchDefault(logProperties, async () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('tapCatch returns original instance when onOk succeeds', () => {
    const res = ResultFactory.ok(1);
    const onOk = mock.fn(() => undefined);
    const errorResultFactory = mock.fn(() => ResultFactory.userError({ log: false }, 'UE', 'unreachable'));

    const out = res.tapCatch(onOk, errorResultFactory);

    assert.equal(onOk.mock.calls.length, 1);
    assert.equal(errorResultFactory.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapCatch returns original instance when onOk succeeds asynchronously', async () => {
    const res = ResultFactory.ok(1);
    const onOk = mock.fn(async () => undefined);
    const errorResultFactory = mock.fn(() => ResultFactory.userError({ log: false }, 'UE', 'unreachable'));

    const out = await res.tapCatch(onOk, errorResultFactory);

    assert.equal(onOk.mock.calls.length, 1);
    assert.equal(errorResultFactory.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapCatch returns error from errorResultFactory when onOk throws', () => {
    const res = ResultFactory.ok(1);
    const out = res.tapCatch(
      () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['tapCatch'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('tapCatch returns error from errorResultFactory when onOk rejects', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.tapCatch(
      async () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['tapCatch'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('tapErrorCatchDefault on ok result does not call onError and returns the original instance', () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(() => undefined);

    const out = res.tapErrorCatchDefault(logProperties, onError);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapErrorCatchDefault on ok result does not call onError and resolves to the original instance', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(async () => undefined);

    const out = await res.tapErrorCatchDefault(logProperties, onError);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapErrorCatch on ok result does not call onError and returns the original instance', () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(() => undefined);
    const errorResultFactory = mock.fn(() => ResultFactory.userError({ log: false }, 'UE', 'unreachable'));

    const out = res.tapErrorCatch(onError, errorResultFactory);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(errorResultFactory.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapErrorCatch on ok result does not call onError and resolves to the original instance', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(async () => undefined);
    const errorResultFactory = mock.fn(() => ResultFactory.userError({ log: false }, 'UE', 'unreachable'));

    const out = await res.tapErrorCatch(onError, errorResultFactory);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(errorResultFactory.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapErrorNoCatch on ok result does not call onError and returns the original instance', () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(() => undefined);

    const out = res.tapErrorNoCatch(onError);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapErrorNoCatch on ok result does not call onError and resolves to the original instance', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const onError = mock.fn(async () => undefined);

    const out = await res.tapErrorNoCatch(onError);

    assert.equal(onError.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('mapNoCatch returns a OkResult with mapped value', () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = res.mapNoCatch((v) => (v.a + 1).toString());

    assert.ok(mapped instanceof AbstractOkResult);
    assert.equal(mapped.isOk, true);
    assert.equal(mapped.discriminantTag, 'OkResult');
    assert.equal(mapped.value, '2');
  });

  test('mapNoCatch returns a OkResult with mapped value', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = await res.mapNoCatch(async (v) => (v.a + 1).toString());

    assert.ok(mapped instanceof AbstractOkResult);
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

  test('mapNoCatch propagates errors thrown by the mapper function', async () => {
    const res = ResultFactory.ok(1);

    const mapRes = res.mapCatch(
      () => {
        throw new Error('boom');
        // void return
      },
      () => ResultFactory.userError({ context: ['mapCatch'], log: false }, 'UE', 'handled'),
    );
    assert.ok(mapRes.isError);

    await assert.rejects(
      () => res.mapNoCatch(async () => {
        throw new Error('boom');
      }).unwrap(),
      Error,
    );
  });

  test('mapCatchDefault returns OkResult when mapper succeeds', () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = res.mapCatchDefault({ context: ['mapCatchDefault'] }, (v) => (v.a + 1).toString());

    assert.ok(mapped instanceof AbstractOkResult);
    assert.equal(mapped.value, '2');
  });

  test('mapCatchDefault returns OkResult when mapper succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = await res.mapCatchDefault({ context: ['mapCatchDefault'] }, async (v) => (v.a + 1).toString());

    assert.ok(mapped instanceof AbstractOkResult);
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

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('mapCatchDefault returns TechnicalErrorResult when mapper throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.mapCatchDefault(
      { context: ['mapCatchDefault'] },
      async () => {
        throw new Error('boom');
      },
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('mapCatchDefault logs when mapper throws', () => {
    const res = ResultFactory.ok(1);
    res.mapCatchDefault(
      { context: ['mapCatchDefault'] },
      () => {
        throw new Error('boom');
      },
    );

    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('mapCatch returns OkResult when mapper succeeds', () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = res.mapCatch(
      (v) => (v.a + 1).toString(),
      () => ResultFactory.userError({ context: ['mapCatch'], log: false }, 'UE', 'unreachable'),
    );

    assert.ok(mapped instanceof AbstractOkResult);
    assert.equal(mapped.value, '2');
  });

  test('mapCatch returns OkResult when mapper succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const mapped = await res.mapCatch(
      async (v) => (v.a + 1).toString(),
      () => ResultFactory.userError({ context: ['mapCatch'], log: false }, 'UE', 'unreachable'),
    );

    assert.ok(mapped instanceof AbstractOkResult);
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

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapCatch returns ErrorResult from errorResultFactory when mapper throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.mapCatch(
      async () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['mapCatch'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('andThenNoCatch on success calls the function and returns its result', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn((n: number) => ResultFactory.ok(n + 1));
    const next = res.andThenNoCatch(fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof AbstractOkResult);
    assert.equal(next.value, 2);
  });

  test('andThenNoCatch on success calls the function and returns its result', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async (n: number) => ResultFactory.ok(n + 1));
    const next = await res.andThenNoCatch(fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof AbstractOkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatchDefault returns OkResult when function succeeds', () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn((n: number) => ResultFactory.ok(n + 1));
    const next = res.andThenCatchDefault({ context: ['andThenCatchDefault'] }, fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof AbstractOkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatchDefault returns OkResult when function succeeds', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async (n: number) => ResultFactory.ok(n + 1));
    const next = await res.andThenCatchDefault({ context: ['andThenCatchDefault'] }, fn);

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof AbstractOkResult);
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

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('andThenCatchDefault returns TechnicalErrorResult when function throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.andThenCatchDefault(
      { context: ['andThenCatchDefault'] },
      async () => {
        throw new Error('boom');
      },
    );

    assert.ok(out instanceof AbstractErrorResult);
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
    assert.ok(next instanceof AbstractOkResult);
    assert.equal(next.value, 2);
  });

  test('andThenCatch returns OkResult when function succeeds', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async (n: number) => ResultFactory.ok(n + 1));
    const next = await res.andThenCatch(
      fn,
      () => ResultFactory.userError({ context: ['andThenCatch'], log: false }, 'UE', 'unreachable'),
    );

    assert.equal(fn.mock.calls.length, 1);
    assert.ok(next instanceof AbstractOkResult);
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

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('andThenCatch returns ErrorResult from errorResultFactory when function throws', async () => {
    const res = ResultFactory.ok(1);
    const out = await res.andThenCatch(
      async () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context: ['andThenCatch'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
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
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 1);
  });

  test('orElseNoCatch on success returns the original ok result and does not call the function', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async () => {
      throw new Error('should not be called');
    });
    const out = await res.orElseNoCatch(fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof AbstractOkResult);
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
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 1);
  });

  test('orElseCatchDefault on success returns the original ok result and does not call the function', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async () => {
      throw new Error('should not be called');
    });
    const out = await res.orElseCatchDefault({ context: ['orElseCatchDefault'] }, fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof AbstractOkResult);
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
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 1);
  });

  test('orElseCatch on success returns the original ok result and does not call the function', async () => {
    const res = ResultFactory.ok(1);
    const fn = mock.fn(async () => {
      throw new Error('should not be called');
    });
    const out = await res.orElseCatch(
      fn,
      () => ResultFactory.userError({ context: ['orElseCatch'], log: false }, 'UE', 'unreachable'),
    );

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 1);
  });

  test('mapErrorNoCatch on success returns the same ok instance and does not call the mapper', () => {
    const res = ResultFactory.ok(1);
    const mapper = mock.fn(() => {
      throw new Error('should not be called');
    });

    const out = res.mapErrorNoCatch(mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, res);
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 1);
  });

  test('mapError returns original instance for async mapper', async () => {
    const res = ResultFactory.ok(1);
    const mapper = mock.fn(async () => new UserErrorResultDetails({ context: ['x'] }));

    const out = await res.mapErrorNoCatch(mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('foldNoCatch calls onOk and returns its result', () => {
    const res = ResultFactory.ok({ a: 1 });

    const output = res.foldNoCatch(
      (value) => value.a + 1,
      () => -1,
    );

    assert.equal(output, 2);
  });

  test('foldNoCatch calls onOk and returns its result', async () => {
    const res = ResultFactory.ok({ a: 1 });

    const output = await res.foldNoCatch(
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

  test('foldCatchDefault returns ok handler result when ok handler succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const output = await res.foldCatchDefault(
      { context: ['foldCatchDefault'] },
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

  test('foldCatch returns ok handler result when ok handler succeeds', async () => {
    const res = ResultFactory.ok({ a: 1 });
    const output = await res.foldCatch(
      async (value) => value.a + 1,
      () => ResultFactory.userError({ context: ['foldCatch'], log: false }, 'UE', 'unreachable'),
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

    assert.ok(output instanceof AbstractErrorResult);
    assert.ok(output.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('matchCatchDefault returns TechnicalErrorResult when ok handler throws', async () => {
    const res = ResultFactory.ok(42);

    const output = await res.matchCatchDefault(
      { context: ['matchCatchDefault'] },
      {
        ok: async () => {
          throw new Error('boom');
        },
        error: async () => 'unreachable',
      },
    );

    assert.ok(output instanceof AbstractErrorResult);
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

    assert.ok(output instanceof AbstractErrorResult);
    assert.ok(output.errorDetails instanceof UserErrorResultDetails);
  });

  test('matchCatch returns ErrorResult from okErrorResultFactory when ok handler throws', async () => {
    const res = ResultFactory.ok(42);

    const output = await res.matchCatch({
      ok: async () => {
        throw new Error('boom');
      },
      okErrorResultFactory: (err: unknown) => ResultFactory.userError({ context: ['matchCatch'], log: false }, 'UE', String(err)),
      error: async () => 'unreachable',
    });

    assert.ok(output instanceof AbstractErrorResult);
    assert.ok(output.errorDetails instanceof UserErrorResultDetails);
  });

  test('chaining works (sync only)', () => {
    const r1 = ResultFactory
      .ok('41')
      .mapNoCatch((s) => Number.parseInt(s, 10));
    const r2 = r1.andThenNoCatch((n: number) => ResultFactory.ok(n + 1));
    if (r2.isError) {
      assert.fail('expected ok');
    }
    const r3 = r2.mapNoCatch((n: number) => n + 1);

    assert.ok(r3 instanceof AbstractOkResult);
    assert.equal(r3.value, 43);
  });

  test('chaining works (async only)', async () => {
    const r = await ResultFactory.ok(1)
      .mapNoCatch(async (n: number) => n + 1)
      .andThenNoCatch(async (n: number) => ResultFactory.ok(n + 1))
      .mapNoCatch(async (n: number) => n + 1);

    assert.ok(r instanceof AbstractOkResult);
    assert.equal(r.value, 4);
  });

  test('chaining works (mixed sync and async)', async () => {
    const r1 = ResultFactory.ok(1).mapNoCatch((n) => n + 1);
    const r2 = await (r1.andThenNoCatch(async (n: number) => ResultFactory.ok(n * 2)) as unknown as Promise<unknown>);
    const r2Result = r2 as AbstractOkResult<number> | AbstractErrorResult<AllErrorResultDetails>;
    if (r2Result instanceof AbstractErrorResult) {
      assert.fail('expected ok');
    }
    const r3 = r2Result.mapNoCatch((n: number) => n + 1);

    assert.ok(r3 instanceof AbstractOkResult);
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
    const onOk = mock.fn(() => 'fallback');

    assert.equal(res.errorDetailsOrNull(), null);
    assert.equal(res.errorDetailsOrUndefined(), undefined);
    assert.equal(res.errorDetailsOrDefault('x'), 'x');
    assert.equal(res.errorDetailsOrElse(onOk), 'fallback');
    assert.equal(onOk.mock.calls.length, 1);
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

    assert.ok(voidRes instanceof AbstractOkResult);
    assert.equal(voidRes.isOk, true);
    assert.equal(voidRes.discriminantTag, 'OkResult');
    assert.equal(voidRes.value, undefined);
  });

  test('toVoidResult returns frozen void singleton', () => {
    const res = ResultFactory.ok('value');
    const voidRes = res.toVoidResult();

    assert.equal(voidRes.isOk, true);
    assert.equal(voidRes.value, undefined);
    assert.equal(Object.isFrozen(voidRes), true);
  });
});

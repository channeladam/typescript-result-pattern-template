import assert from 'node:assert/strict';

import { afterEach, beforeEach, describe, mock, test, type Mock } from 'node:test';

// Results
import { AbstractErrorResult, AbstractOkResult, ResultLikePromise, type AbstractErrorResultDetails, type ResultLike as PackageResultLike } from 'ts-result-pattern';
import { Result } from 'tests/fixtures/test-result';

// Error Result Details
import { TechnicalErrorResultDetails } from '../fixtures/test-error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from '../fixtures/test-error-result-details/user-error-result-details';

// Factories
import { configureTestResultConstructors } from '../fixtures/test-results-like-promise';

let errorSpy: Mock<(typeof console)['error']>;

beforeEach(() => {
  configureTestResultConstructors();
  errorSpy = mock.method(console, 'error', () => undefined);
});

afterEach(() => {
  mock.restoreAll();
});

const logProperties = { context: ['test'] };

describe('ResultLikePromise', () => {
  test('unwrap resolves to the original result', async () => {
    const res: PackageResultLike<number, never> = Result.ok(1);
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(res);

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.unwrap();

    assert.equal(out, res);
  });

  test('then delegates to the underlying promise', async () => {
    const res: PackageResultLike<number, never> = Result.ok(1);
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(res);

    const out: number = await promise.then((value) => (value.isOk ? value.value : -1));

    assert.equal(out, 1);
  });

  test('fromResult resolves to the original result', async () => {
    const res: PackageResultLike<number, never> = Result.ok(1);
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(res);

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise;

    assert.equal(out, res);
  });

  test('fromPromise resolves to the original result', async () => {
    const res: PackageResultLike<number, never> = Result.ok(2);
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromPromise(Promise.resolve(res));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise;

    assert.equal(out, res);
  });

  test('foldNoCatch resolves using ok handler', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: number | void = await promise.foldNoCatch((value) => value + 1, () => -1);

    assert.equal(out, 2);
  });

  test('foldCatchDefault returns TechnicalErrorResult when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: unknown = await promise.foldCatchDefault(
      logProperties,
      () => {
        throw new Error('boom');
      },
      () => -1,
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('foldCatch returns ErrorResult from okErrorResultFactory when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: unknown = await promise.foldCatch(
      () => {
        throw new Error('boom');
      },
      () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      () => -1,
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('matchNoCatch resolves using ok handler', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: number | void = await promise.matchNoCatch({
      ok: (value) => value + 1,
      error: () => -1,
    });

    assert.equal(out, 2);
  });

  test('matchCatchDefault returns TechnicalErrorResult when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: unknown = await promise.matchCatchDefault(logProperties, {
      ok: () => {
        throw new Error('boom');
      },
      error: () => -1,
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('matchCatch returns ErrorResult from okErrorResultFactory when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: unknown = await promise.matchCatch({
      ok: () => {
        throw new Error('boom');
      },
      okErrorResultFactory: () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      error: () => -1,
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('tapNoCatch invokes ok handler and returns original instance', async () => {
    const res: PackageResultLike<number, never> = Result.ok(1);
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(res);
    const onOk = mock.fn(() => undefined);

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.tapNoCatch(onOk);

    assert.equal(onOk.mock.calls.length, 1);
    assert.equal(out, res);
  });

  test('tapCatchDefault returns original instance when onOk succeeds', async () => {
    const res: PackageResultLike<number, never> = Result.ok(1);
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(res);
    const onOk = mock.fn(() => undefined);

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.tapCatchDefault(logProperties, onOk);

    assert.equal(onOk.mock.calls.length, 1);
    assert.equal(out, res);
  });

  test('tapCatchDefault returns TechnicalErrorResult when onOk throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.tapCatchDefault(logProperties, () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('tapCatch returns original instance when onOk succeeds', async () => {
    const res: PackageResultLike<number, never> = Result.ok(1);
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(res);
    const onOk = mock.fn(() => undefined);
    const errorResultFactory = mock.fn(() => Result.userError({ log: false }, 'UE', 'unreachable'));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.tapCatch(onOk, errorResultFactory);

    assert.equal(onOk.mock.calls.length, 1);
    assert.equal(errorResultFactory.mock.calls.length, 0);
    assert.equal(out, res);
  });

  test('tapCatch returns error from errorResultFactory when onOk throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.tapCatch(
      () => {
        throw new Error('boom');
      },
      () => Result.userError({ context: ['tapCatch'], log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('tapError invokes error handler and returns original instance', async () => {
    const err: PackageResultLike<never, UserErrorResultDetails> = Result.userError({ context: ['tapError'], log: false }, 'UE', 'nope');
    const promise: ResultLikePromise<never, AbstractErrorResultDetails | UserErrorResultDetails> = ResultLikePromise.fromResult(err);
    const onError = mock.fn(() => undefined);

    const out: PackageResultLike<never, AbstractErrorResultDetails | UserErrorResultDetails> = await promise.tapErrorNoCatch(onError);

    assert.equal(onError.mock.calls.length, 1);
    assert.equal(out, err);
  });

  test('mapNoCatch maps ok values', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.mapNoCatch((value) => value + 1);

    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 2);
  });

  test('mapNoCatch preserves error results', async () => {
    const err: PackageResultLike<never, UserErrorResultDetails> = Result.userError({ context: ['mapNoCatch'], log: false }, 'UE', 'nope');
    const promise: ResultLikePromise<never, AbstractErrorResultDetails | UserErrorResultDetails> = ResultLikePromise.fromResult(err);
    const mapper = mock.fn(() => 1);

    const out: PackageResultLike<number, AbstractErrorResultDetails | UserErrorResultDetails> = await promise.mapNoCatch(mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, err);
  });

  test('mapCatchDefault returns TechnicalErrorResult when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.mapCatchDefault(logProperties, () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('mapCatch returns ErrorResult from errorResultFactory when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.mapCatch(
      () => {
        throw new Error('boom');
      },
      () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapErrorNoCatch maps error details', async () => {
    const err: PackageResultLike<never, UserErrorResultDetails> = Result.userError({ context: ['mapError'], log: false }, 'UE', 'nope');
    const promise: ResultLikePromise<never, AbstractErrorResultDetails | UserErrorResultDetails> = ResultLikePromise.fromResult(err);

    const out: PackageResultLike<never, AbstractErrorResultDetails | TechnicalErrorResultDetails | UserErrorResultDetails> = await promise.mapErrorNoCatch((details) => {
      const context = details instanceof UserErrorResultDetails ? details.context : ['mapError'];
      const correlationId = details instanceof UserErrorResultDetails ? details.correlationId : undefined;
      return new TechnicalErrorResultDetails({
        context,
        correlationId,
        errorCode: 'TE',
        errorMessage: 'mapped',
      });
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'TE');
  });

  test('andThenNoCatch chains ok values', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number, AbstractErrorResultDetails> = await promise.andThenNoCatch((value) => Result.ok(value + 1));

    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 2);
  });

  test('andThenCatchDefault returns TechnicalErrorResult when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number | void, AbstractErrorResultDetails> = await promise.andThenCatchDefault(logProperties, () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('andThenCatch returns ErrorResult from errorResultFactory when ok handler throws', async () => {
    const promise: ResultLikePromise<number, AbstractErrorResultDetails> = ResultLikePromise.fromResult(Result.ok(1));

    const out: PackageResultLike<number | void, AbstractErrorResultDetails> = await promise.andThenCatch(
      () => {
        throw new Error('boom');
      },
      () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('orElseNoCatch handles error results', async () => {
    const err: PackageResultLike<never, UserErrorResultDetails> = Result.userError({ context: ['orElseNoCatch'], log: false }, 'UE', 'nope');
    const promise: ResultLikePromise<never, AbstractErrorResultDetails | UserErrorResultDetails> = ResultLikePromise.fromResult(err);

    const out: PackageResultLike<number, AbstractErrorResultDetails | UserErrorResultDetails> = await promise.orElseNoCatch(() => Result.ok(123));

    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 123);
  });

  test('orElseCatchDefault returns TechnicalErrorResult when error handler throws', async () => {
    const err: PackageResultLike<never, UserErrorResultDetails> = Result.userError({ context: ['orElseCatchDefault'], log: false }, 'UE', 'nope');
    const promise: ResultLikePromise<never, AbstractErrorResultDetails | UserErrorResultDetails> = ResultLikePromise.fromResult(err);

    const out: PackageResultLike<number, AbstractErrorResultDetails | UserErrorResultDetails> = await promise.orElseCatchDefault(logProperties, () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('orElseCatch returns ErrorResult from errorResultFactory when error handler throws', async () => {
    const err: PackageResultLike<never, UserErrorResultDetails> = Result.userError({ context: ['orElseCatch'], log: false }, 'UE', 'nope');
    const promise: ResultLikePromise<never, AbstractErrorResultDetails | UserErrorResultDetails> = ResultLikePromise.fromResult(err);

    const out: PackageResultLike<number, AbstractErrorResultDetails | UserErrorResultDetails> = await promise.orElseCatch(
      () => {
        throw new Error('boom');
      },
      () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });
});

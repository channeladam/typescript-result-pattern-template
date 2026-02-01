import assert from 'node:assert/strict';
import { afterEach, describe, mock, test } from 'node:test';

// Results
import { ErrorResult } from './error-result';
import { OkResult } from './ok-result';
import type { ResultLike, Result } from './result.types';

// Factories
import { ResultFactory } from './result-factory';
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';
import type { UserErrorResultDetails } from './error-result-details/user-error-result-details';

const logProperties = { context: ['ResultFluent'] };

describe('Result fluent chaining', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  test('sync fluent chain maps, taps, andThenCatch, orElseCatch, and tapErrorNoCatch', () => {
    const onTap = mock.fn(() => undefined);
    const onTapError = mock.fn(() => undefined);
    const onAndThen = mock.fn((value: number) => ResultFactory.ok(value + 1));
    const onOrElse = mock.fn(() => ResultFactory.ok(-1));

    const out: Result.Ok<number, TechnicalErrorResultDetails | UserErrorResultDetails> | Result.Error<TechnicalErrorResultDetails | UserErrorResultDetails, number> = ResultFactory.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(onTap)
      .andThenCatch(
        onAndThen,
        () => ResultFactory.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      )
      .orElseCatch(
        onOrElse,
        () => ResultFactory.technicalError({ ...logProperties, log: false }, 'TE', 'handled'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isOk);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 3);
    assert.equal(onTap.mock.calls.length, 1);
    assert.deepEqual(onTap.mock.calls[0]?.arguments, [2]);
    assert.equal(onAndThen.mock.calls.length, 1);
    assert.deepEqual(onAndThen.mock.calls[0]?.arguments, [2]);
    assert.equal(onOrElse.mock.calls.length, 0);
    assert.equal(onTapError.mock.calls.length, 0);
  });

  test('async fluent chain maps, taps, andThenCatch, orElseCatch, and tapErrorNoCatch', async () => {
    const onTap = mock.fn(async () => undefined);
    const onTapError = mock.fn(async () => undefined);
    const onAndThen = mock.fn(async (value: number) => ResultFactory.ok(value + 1));
    const onOrElse = mock.fn(async () => ResultFactory.ok(-1));

    const out: ResultLike<number, TechnicalErrorResultDetails> = await ResultFactory.ok(1)
      .mapNoCatch(async (value) => value + 1)
      .tapNoCatch(onTap)
      .andThenCatch(
        onAndThen,
        () => ResultFactory.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      )
      .orElseCatch(
        onOrElse,
        () => ResultFactory.technicalError({ ...logProperties, log: false }, 'TE', 'handled'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isOk);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 3);
    assert.equal(onTap.mock.calls.length, 1);
    assert.deepEqual(onTap.mock.calls[0]?.arguments, [2]);
    assert.equal(onAndThen.mock.calls.length, 1);
    assert.deepEqual(onAndThen.mock.calls[0]?.arguments, [2]);
    assert.equal(onOrElse.mock.calls.length, 0);
    assert.equal(onTapError.mock.calls.length, 0);
  });

  test('mixed fluent chain maps, taps, andThenCatch, orElseCatch, and tapErrorNoCatch', async () => {
    const onTap = mock.fn(async () => undefined);
    const onTapError = mock.fn(() => undefined);
    const onAndThen = mock.fn((value: number) => ResultFactory.ok(value + 1));
    const onOrElse = mock.fn(async () => ResultFactory.ok(-1));

    const out: ResultLike<number, TechnicalErrorResultDetails> = await ResultFactory.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(onTap)
      .andThenCatch(
        onAndThen,
        () => ResultFactory.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      )
      .orElseCatch(
        onOrElse,
        () => ResultFactory.technicalError({ ...logProperties, log: false }, 'TE', 'handled'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 3);
    assert.equal(onTap.mock.calls.length, 1);
    assert.deepEqual(onTap.mock.calls[0]?.arguments, [2]);
    assert.equal(onAndThen.mock.calls.length, 1);
    assert.deepEqual(onAndThen.mock.calls[0]?.arguments, [2]);
    assert.equal(onOrElse.mock.calls.length, 0);
    assert.equal(onTapError.mock.calls.length, 0);
  });

  test('fluent chain surfaces errors when andThenCatch returns error', async () => {
    const onTapError = mock.fn(() => undefined);

    const out: ResultLike<never, TechnicalErrorResultDetails | UserErrorResultDetails> = await ResultFactory.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(() => undefined)
      .andThenCatch(
        async () => ResultFactory.userError({ ...logProperties, log: false }, 'UE', 'this function is executed'),
        () => ResultFactory.technicalError({ ...logProperties, log: false }, 'TE', 'unreachable'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isError);
    assert.ok(out instanceof ErrorResult);
    assert.ok(out.isUserError);
    assert.equal(out.errorDetails.errorCode, 'UE');
    assert.equal(onTapError.mock.calls.length, 1);
    assert.equal(onTapError.mock.calls[0]?.arguments.length, 1);
  });


  test('fluent chain surfaces errors when andThenCatch returns error and orElseCatch transforms error into ok', async () => {
    const onTapError = mock.fn(() => undefined);

    const out: ResultLike<number, TechnicalErrorResultDetails | UserErrorResultDetails> = await ResultFactory.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(() => undefined)
      .andThenCatch(
        () => ResultFactory.userError({ ...logProperties, log: false }, 'UE', 'this function is executed'),
        () => ResultFactory.technicalError({ ...logProperties, log: false }, 'TE', 'unreachable'),
      )
      .orElseCatch(
        async () => ResultFactory.ok(0), // this is executed
        () => ResultFactory.technicalError({ ...logProperties, log: false }, 'TE', 'fallback-error'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isOk);
    assert.ok(out instanceof OkResult);
    assert.equal(out.value, 0);
    assert.equal(onTapError.mock.calls.length, 0);
  });
});

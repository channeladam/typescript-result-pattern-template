import assert from 'node:assert/strict';
import { afterEach, describe, mock, test } from 'node:test';

// Results
import { AbstractErrorResult } from '../../src/results/abstract-error-result';
import { AbstractOkResult } from '../../src/results/abstract-ok-result';
import { Result } from 'tests/fixtures/test-result';
import type { AbstractErrorResultDetails, ResultLike as PackageResultLike } from 'ts-result-pattern';

import type { TechnicalErrorResultDetails } from 'tests/fixtures/test-error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from 'tests/fixtures/test-error-result-details/user-error-result-details';

// Factories
import { configureTestResultConstructors } from '../fixtures/test-results-like-promise';

const logProperties = { context: ['ResultFluent'] };

describe('Result fluent chaining', () => {
  configureTestResultConstructors();
  afterEach(() => {
    mock.restoreAll();
  });

  test('sync fluent chain maps, taps, andThenCatch, orElseCatch, and tapErrorNoCatch', () => {
    const onTap = mock.fn(() => undefined);
    const onTapError = mock.fn(() => undefined);
    const onAndThen = mock.fn((value: number): PackageResultLike<number, never> => Result.ok(value + 1));
    const onOrElse = mock.fn((): PackageResultLike<number, never> => Result.ok(-1));

    const out: PackageResultLike<number, TechnicalErrorResultDetails | UserErrorResultDetails | AbstractErrorResultDetails> = Result.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(onTap)
      .andThenCatch(
        onAndThen,
        () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      )
      .orElseCatch(
        onOrElse,
        () => Result.technicalError({ ...logProperties, log: false }, 'TE', 'handled'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isOk);
    assert.ok(out instanceof AbstractOkResult);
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
    const onAndThen = mock.fn(async (value: number): Promise<PackageResultLike<number, never>> => Result.ok(value + 1));
    const onOrElse = mock.fn(async (): Promise<PackageResultLike<number, never>> => Result.ok(-1));

    const out: PackageResultLike<number, TechnicalErrorResultDetails | AbstractErrorResultDetails> = await Result.ok(1)
      .mapNoCatch(async (value) => value + 1)
      .tapNoCatch(onTap)
      .andThenCatch(
        onAndThen,
        () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      )
      .orElseCatch(
        onOrElse,
        () => Result.technicalError({ ...logProperties, log: false }, 'TE', 'handled'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isOk);
    assert.ok(out instanceof AbstractOkResult);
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
    const onAndThen = mock.fn((value: number): PackageResultLike<number, never> => Result.ok(value + 1));
    const onOrElse = mock.fn(async (): Promise<PackageResultLike<number, never>> => Result.ok(-1));

    const out: PackageResultLike<number, TechnicalErrorResultDetails | AbstractErrorResultDetails> = await Result.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(onTap)
      .andThenCatch(
        onAndThen,
        () => Result.userError({ ...logProperties, log: false }, 'UE', 'handled'),
      )
      .orElseCatch(
        onOrElse,
        () => Result.technicalError({ ...logProperties, log: false }, 'TE', 'handled'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out instanceof AbstractOkResult);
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

    const out: PackageResultLike<never, TechnicalErrorResultDetails | UserErrorResultDetails | AbstractErrorResultDetails> = await Result.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(() => undefined)
      .andThenCatch(
        async () => Result.userError({ ...logProperties, log: false }, 'UE', 'this function is executed'),
        () => Result.technicalError({ ...logProperties, log: false }, 'TE', 'unreachable'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isError);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UE');
    assert.equal(onTapError.mock.calls.length, 1);
    assert.equal(onTapError.mock.calls[0]?.arguments.length, 1);
  });


  test('fluent chain surfaces errors when andThenCatch returns error and orElseCatch transforms error into ok', async () => {
    const onTapError = mock.fn(() => undefined);

    const out: PackageResultLike<number, TechnicalErrorResultDetails | UserErrorResultDetails | AbstractErrorResultDetails> = await Result.ok(1)
      .mapNoCatch((value) => value + 1)
      .tapNoCatch(() => undefined)
      .andThenCatch(
        () => Result.userError({ ...logProperties, log: false }, 'UE', 'this function is executed'),
        () => Result.technicalError({ ...logProperties, log: false }, 'TE', 'unreachable'),
      )
      .orElseCatch(
        async () => Result.ok(0), // this is executed
        () => Result.technicalError({ ...logProperties, log: false }, 'TE', 'fallback-error'),
      )
      .tapErrorNoCatch(onTapError);

    assert.ok(out.isOk);
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 0);
    assert.equal(onTapError.mock.calls.length, 0);
  });
});

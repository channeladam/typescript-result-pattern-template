import assert from 'node:assert/strict';

import { describe, test, beforeEach, afterEach, mock, type Mock } from 'node:test';

// Results
import { AbstractOkResult } from '../../src/results/abstract-ok-result';
import { TestErrorResult as AbstractErrorResult, configureTestResultConstructors } from '../fixtures/test-results-like-promise';

// Error Result Details
import { AssertionFailedErrorResultDetails, TechnicalErrorResultDetails, UserErrorResultDetails } from '../fixtures/error-result-details';

// Factories
import { TestResultFactory as ResultFactory } from '../fixtures/test-result-factory';

let logSpy: Mock<(typeof console)['log']>;
let debugSpy: Mock<(typeof console)['debug']>;
let infoSpy: Mock<(typeof console)['info']>;
let warnSpy: Mock<(typeof console)['warn']>;
let errorSpy: Mock<(typeof console)['error']>;

beforeEach(() => {
  configureTestResultConstructors();
  logSpy = mock.method(console, 'log', () => undefined);
  debugSpy = mock.method(console, 'debug', () => undefined);
  infoSpy = mock.method(console, 'info', () => undefined);
  warnSpy = mock.method(console, 'warn', () => undefined);
  errorSpy = mock.method(console, 'error', () => undefined);
});

afterEach(() => {
  mock.restoreAll();
});

const context = ['Domain', 'App', 'Service', 'op'];
const correlationId = 'corr-1';
const errorInstanceId = 'err-1';

describe('Result processing and type guard methods', () => {
  test('isErrorDetailsInstanceOf returns true for matching error details and false otherwise', () => {
    const technicalDetails = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(technicalDetails);
    const ok = ResultFactory.ok(1);

    assert.equal(err.isErrorDetailsInstanceOf(TechnicalErrorResultDetails), true);
    assert.equal(err.isErrorDetailsInstanceOf(UserErrorResultDetails), false);
    assert.equal(ok.isErrorDetailsInstanceOf(TechnicalErrorResultDetails), false);
  });

  test('foldNoCatch routes to onError for error results and provides correct instance', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );
    const out = err.foldNoCatch(
      () => 'success-path',
      (e) => {
        assert.ok(e instanceof TechnicalErrorResultDetails);
        return 'error-path';
      },
    );
    assert.equal(out, 'error-path');
  });

  test('foldNoCatch routes to onError for error results and provides correct instance', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );
    const out = await err.foldNoCatch(
      async () => 'success-path',
      async (e) => {
        assert.ok(e instanceof TechnicalErrorResultDetails);
        return 'error-path';
      },
    );
    assert.equal(out, 'error-path');
  });

  test('matchNoCatch routes to error handler for error results and provides correct instance', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const out = await err.matchNoCatch({
      ok: async () => 'success-path',
      error: async (e) => {
        assert.ok(e instanceof TechnicalErrorResultDetails);
        return 'error-path';
      },
    });

    assert.equal(out, 'error-path');
  });

  test('tap on error result does not call onOk and returns the original instance', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );
    const onOk = mock.fn(() => undefined);

    const out = err.tapNoCatch(onOk);

    assert.equal(onOk.mock.calls.length, 0);
    assert.equal(out, err);
  });

  test('tap on error result does not call onOk and resolves to the original instance', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );
    const onOk = mock.fn(async () => undefined);

    const out = await err.tapNoCatch(onOk);

    assert.equal(onOk.mock.calls.length, 0);
    assert.equal(out, err);
  });

  test('tapErrorNoCatch on error result calls onError and returns the original instance', () => {
    const details = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(details);
    const onError = mock.fn(() => undefined);

    const out = err.tapErrorNoCatch(onError);

    assert.equal(onError.mock.calls.length, 1);
    const call = onError.mock.calls[0];
    assert.ok(call);
    assert.deepEqual(call.arguments, [details]);
    assert.equal(out, err);
  });

  test('tapErrorNoCatch on error result calls onError and resolves to the original instance', async () => {
    const details = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(details);
    const onError = mock.fn(async () => undefined);

    const out = await err.tapErrorNoCatch(onError);

    assert.equal(onError.mock.calls.length, 1);
    const call = onError.mock.calls[0];
    assert.ok(call);
    assert.deepEqual(call.arguments, [details]);
    assert.equal(out, err);
  });

  test('tapErrorCatchDefault returns TechnicalErrorResult when onError throws', () => {
    const details = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(details);

    const out = err.tapErrorCatchDefault({ context }, () => {
      throw new Error('unexpected');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UNEXPECTED');
  });

  test('tapErrorCatchDefault returns TechnicalErrorResult when onError rejects', async () => {
    const details = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(details);

    const out = await err.tapErrorCatchDefault({ context }, async () => {
      throw new Error('unexpected');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UNEXPECTED');
  });

  test('tapErrorCatch returns error from errorResultFactory when onError throws', () => {
    const details = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(details);

    const out = err.tapErrorCatch(
      () => {
        throw new Error('unexpected');
      },
      () => ResultFactory.userError({ context, log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UE');
  });

  test('tapErrorCatch returns error from errorResultFactory when onError rejects', async () => {
    const details = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(details);

    const out = await err.tapErrorCatch(
      async () => {
        throw new Error('unexpected');
      },
      () => ResultFactory.userError({ context, log: false }, 'UE', 'handled'),
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UE');
  });

  test('matchCatchDefault routes to error handler for error results and does not call ok handler', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const okHandler = mock.fn(() => 'success-path');
    const errorHandler = mock.fn(() => 'error-path');

    const out = err.matchCatchDefault(
      { context },
      {
        ok: okHandler,
        error: errorHandler,
      },
    );

    assert.equal(okHandler.mock.calls.length, 0);
    assert.equal(errorHandler.mock.calls.length, 1);
    assert.equal(out, 'error-path');
  });

  test('matchCatchDefault routes to error handler for error results and does not call ok handler', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const okHandler = mock.fn(async () => 'success-path');
    const errorHandler = mock.fn(async () => 'error-path');

    const out = await err.matchCatchDefault(
      { context },
      {
        ok: okHandler,
        error: errorHandler,
      },
    );

    assert.equal(okHandler.mock.calls.length, 0);
    assert.equal(errorHandler.mock.calls.length, 1);
    assert.equal(out, 'error-path');
  });

  test('matchNoCatch prefers standard error-details specific handler when provided', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const technicalHandler = mock.fn(() => 'technical-path');
    const errorHandler = mock.fn(() => 'generic-error-path');

    const out = err.matchNoCatch({
      ok: () => 'success-path',
      technicalError: technicalHandler,
      error: errorHandler,
    });

    assert.equal(technicalHandler.mock.calls.length, 1);
    assert.equal(errorHandler.mock.calls.length, 0);
    assert.equal(out, 'technical-path');
  });

  test('matchNoCatch prefers standard error-details specific handler when provided', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const technicalHandler = mock.fn(async () => 'technical-path');
    const errorHandler = mock.fn(async () => 'generic-error-path');

    const out = await err.matchNoCatch({
      ok: async () => 'success-path',
      technicalError: technicalHandler,
      error: errorHandler,
    });

    assert.equal(technicalHandler.mock.calls.length, 1);
    assert.equal(errorHandler.mock.calls.length, 0);
    assert.equal(out, 'technical-path');
  });

  test('matchCatchDefault prefers standard error-details specific handler when provided', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const technicalHandler = mock.fn(() => 'technical-path');
    const errorHandler = mock.fn(() => 'generic-error-path');

    const out = err.matchCatchDefault(
      { context },
      {
        ok: () => 'success-path',
        technicalError: technicalHandler,
        error: errorHandler,
      },
    );

    assert.equal(technicalHandler.mock.calls.length, 1);
    assert.equal(errorHandler.mock.calls.length, 0);
    assert.equal(out, 'technical-path');
  });

  test('matchCatch prefers standard error-details specific handler when provided', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const technicalHandler = mock.fn(() => 'technical-path');
    const errorHandler = mock.fn(() => 'generic-error-path');
    const okHandler = mock.fn(() => 'success-path');
    const okErrorResultFactory = mock.fn(() => ResultFactory.userError({ context, log: false }, 'UE', 'unreachable'));

    const out = err.matchCatch({
      ok: okHandler,
      okErrorResultFactory,
      technicalError: technicalHandler,
      error: errorHandler,
    });

    assert.equal(okHandler.mock.calls.length, 0);
    assert.equal(okErrorResultFactory.mock.calls.length, 0);
    assert.equal(technicalHandler.mock.calls.length, 1);
    assert.equal(errorHandler.mock.calls.length, 0);
    assert.equal(out, 'technical-path');
  });

  test('matchCatch prefers standard error-details specific handler when provided', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const technicalHandler = mock.fn(async () => 'technical-path');
    const errorHandler = mock.fn(async () => 'generic-error-path');
    const okHandler = mock.fn(async () => 'success-path');
    const okErrorResultFactory = mock.fn(() => ResultFactory.userError({ context, log: false }, 'UE', 'unreachable'));

    const out = await err.matchCatch({
      ok: okHandler,
      okErrorResultFactory,
      technicalError: technicalHandler,
      error: errorHandler,
    });

    assert.equal(okHandler.mock.calls.length, 0);
    assert.equal(okErrorResultFactory.mock.calls.length, 0);
    assert.equal(technicalHandler.mock.calls.length, 1);
    assert.equal(errorHandler.mock.calls.length, 0);
    assert.equal(out, 'technical-path');
  });

  test('matchCatch routes to error handler for error results and does not call ok handler or okErrorResultFactory', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const okHandler = mock.fn(() => 'success-path');
    const okErrorResultFactory = mock.fn(() => ResultFactory.userError({ context, log: false }, 'UE', 'unreachable'));
    const errorHandler = mock.fn(() => 'error-path');

    const out = err.matchCatch({
      ok: okHandler,
      okErrorResultFactory,
      error: errorHandler,
    });

    assert.equal(okHandler.mock.calls.length, 0);
    assert.equal(okErrorResultFactory.mock.calls.length, 0);
    assert.equal(errorHandler.mock.calls.length, 1);
    assert.equal(out, 'error-path');
  });

  test('matchCatch routes to error handler for error results and does not call ok handler or okErrorResultFactory', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const okHandler = mock.fn(async () => 'success-path');
    const okErrorResultFactory = mock.fn(() => ResultFactory.userError({ context, log: false }, 'UE', 'unreachable'));
    const errorHandler = mock.fn(async () => 'error-path');

    const out = await err.matchCatch({
      ok: okHandler,
      okErrorResultFactory,
      error: errorHandler,
    });

    assert.equal(okHandler.mock.calls.length, 0);
    assert.equal(okErrorResultFactory.mock.calls.length, 0);
    assert.equal(errorHandler.mock.calls.length, 1);
    assert.equal(out, 'error-path');
  });

  test('matchNoCatch routes to error handler for error results and provides correct instance', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const out = err.matchNoCatch({
      ok: () => 'success-path',
      error: (e) => {
        assert.ok(e instanceof TechnicalErrorResultDetails);
        return 'error-path';
      },
    });

    assert.equal(out, 'error-path');
  });

  test('ErrorResult valueOrNull / valueOrUndefined / valueOrDefault / valueOrElse behave as error result', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );

    assert.equal(err.valueOrNull(), null);
    assert.equal(err.valueOrUndefined(), undefined);
    assert.equal(err.valueOrDefault(123), 123);
    assert.equal(err.valueOrElse((e) => e.errorCode ?? 'missing'), 'UE');
  });

  test('ErrorResult errorDetailsOrNull / errorDetailsOrUndefined / errorDetailsOrDefault / errorDetailsOrElse return error details', () => {
    const errDetails = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(errDetails);

    assert.equal(err.errorDetailsOrNull(), errDetails);
    assert.equal(err.errorDetailsOrUndefined(), errDetails);
    assert.equal(err.errorDetailsOrDefault('x'), errDetails);
    assert.equal(err.errorDetailsOrElse(() => 'fallback'), errDetails);
  });

  test('ErrorResult errorDetailsOrThrow returns the error details and does not call error factory', () => {
    const errDetails = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(errDetails);
    const errorFactory = mock.fn(() => new Error('should not be called'));

    const out = err.errorDetailsOrThrow(errorFactory);
    assert.equal(out, errDetails);
    assert.equal(errorFactory.mock.calls.length, 0);
  });

  test('ErrorResult toTuple returns [undefined, errorDetails]', () => {
    const errDetails = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(errDetails);
    const tuple = err.toTuple();
    assert.deepEqual(tuple, [undefined, errDetails]);
  });

  test('mapNoCatch on error results returns the same error instance (re-typed) and does not call the mapper', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(() => 'should-not-run');

    const out = err.mapNoCatch(mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapCatchDefault on error results returns the same instance and does not call the mapper', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(() => {
      throw new Error('should-not-run');
    });

    const out = err.mapCatchDefault({ context }, mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapCatchDefault on error results resolves to the same instance and does not call the mapper', async () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(async () => {
      throw new Error('should-not-run');
    });

    const out = await err.mapCatchDefault({ context }, mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapCatch on error results returns the same instance and does not call the mapper', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(() => {
      throw new Error('should-not-run');
    });

    const out = err.mapCatch(mapper, () => ResultFactory.userError({ context, log: false }, 'UE', 'handled'));

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapCatch on error results resolves to the same instance and does not call the mapper', async () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(async () => {
      throw new Error('should-not-run');
    });

    const out = await err.mapCatch(mapper, () => ResultFactory.userError({ context, log: false }, 'UE', 'handled'));

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapNoCatch on error results returns the same error instance (re-typed) and does not call the mapper', async () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(async () => 'should-not-run');

    const out = await err.mapNoCatch(mapper);

    assert.equal(mapper.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('mapErrorNoCatch on error results calls the mapper and returns a new error details instance', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(() => new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE2', errorMessage: 'mapped' }));

    const out = err.mapErrorNoCatch(mapper);

    assert.equal(mapper.mock.calls.length, 1);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'TE2');
  });

  test('mapErrorCatchDefault maps error details when mapper succeeds', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(() => new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE3', errorMessage: 'mapped' }));

    const out = err.mapErrorCatchDefault({ context }, mapper);

    assert.equal(mapper.mock.calls.length, 1);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'TE3');
  });

  test('mapErrorCatchDefault returns TechnicalErrorResult when mapper throws', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );

    const out = err.mapErrorCatchDefault({ context }, () => {
      throw new Error('unexpected');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UNEXPECTED');
  });

  test('mapErrorCatch returns error from factory when mapper throws', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const errorResultFactory = mock.fn(() => ResultFactory.userError({ context, log: false }, 'UE2', 'factory'));

    const out = err.mapErrorCatch(
      () => {
        throw new Error('unexpected');
      },
      errorResultFactory,
    );

    assert.equal(errorResultFactory.mock.calls.length, 1);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UE2');
  });

  test('mapErrorCatch returns error from factory when mapper rejects', async () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const errorResultFactory = mock.fn(() => ResultFactory.userError({ context, log: false }, 'UE2', 'factory'));

    const out = await err.mapErrorCatch(
      async () => {
        throw new Error('unexpected');
      },
      errorResultFactory,
    );

    assert.equal(errorResultFactory.mock.calls.length, 1);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'UE2');
  });

  test('mapErrorNoCatch on error results calls the mapper and returns a new error details instance', async () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    const mapper = mock.fn(async () => new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE2', errorMessage: 'mapped' }));

    const out = await err.mapErrorNoCatch(mapper);

    assert.equal(mapper.mock.calls.length, 1);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(out.errorDetails.errorCode, 'TE2');
  });

  test('foldCatchDefault returns TechnicalErrorResult when onOk callback throws', () => {
    const ok = ResultFactory.ok(42);
    const out = ok.foldCatchDefault(
      { context },
      () => {
        throw new Error('boom');
      },
      () => 'unreachable'
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('foldCatchDefault returns TechnicalErrorResult when onOk callback throws', async () => {
    const ok = ResultFactory.ok(42);
    const out = await ok.foldCatchDefault(
      { context },
      async () => {
        throw new Error('boom');
      },
      async () => 'unreachable'
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('andThenNoCatch on error results returns the same error instance (re-typed) and does not call the function', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );
    const fn = mock.fn(() => ResultFactory.ok('should-not-run'));

    const out = err.andThenNoCatch(fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('andThenNoCatch on error results returns the same error instance (re-typed) and does not call the function', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );
    const fn = mock.fn(async () => ResultFactory.ok('should-not-run'));

    const out = await err.andThenNoCatch(fn);

    assert.equal(fn.mock.calls.length, 0);
    assert.equal(out, err);
    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('orElseNoCatch on error results calls the function and returns its result', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const fn = mock.fn(() => ResultFactory.ok(123));
    const out = err.orElseNoCatch(fn);
    assert.equal(fn.mock.calls.length, 1);
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 123);

    const fn2 = mock.fn(() => ResultFactory.assertionFailedError({}, 'ERR2', 'A different error'));
    const out2 = err.orElseNoCatch(fn2);
    assert.equal(fn2.mock.calls.length, 1);
    assert.ok(out2 instanceof AbstractErrorResult);
    assert.ok(out2.errorDetails instanceof AssertionFailedErrorResultDetails);
    assert.equal(out2.errorDetails.errorCode, 'ERR2');
  });

  test('orElseCatchDefault on error results returns TechnicalErrorResult when handler throws', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const out = err.orElseCatchDefault({ context }, () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('orElseCatchDefault on error results returns TechnicalErrorResult when async handler throws', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const out = await err.orElseCatchDefault({ context }, async () => {
      throw new Error('boom');
    });

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('orElseCatch on error results returns ErrorResult from errorResultFactory when handler throws', () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const out = err.orElseCatch(
      () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context, log: false }, 'UE', 'handled')
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('orElseCatch on error results returns ErrorResult from errorResultFactory when async handler throws', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const out = await err.orElseCatch(
      async () => {
        throw new Error('boom');
      },
      () => ResultFactory.userError({ context, log: false }, 'UE', 'handled')
    );

    assert.ok(out instanceof AbstractErrorResult);
    assert.ok(out.errorDetails instanceof UserErrorResultDetails);
  });

  test('orElseNoCatch on error results calls the function and returns its result', async () => {
    const err = new AbstractErrorResult<TechnicalErrorResultDetails>(
      new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' })
    );

    const fn = mock.fn(async () => ResultFactory.ok(123));
    const out = await err.orElseNoCatch(fn);
    assert.equal(fn.mock.calls.length, 1);
    assert.ok(out instanceof AbstractOkResult);
    assert.equal(out.value, 123);

    const fn2 = mock.fn(async () => ResultFactory.assertionFailedError({}, 'ERR2', 'A different error'));
    const out2 = await err.orElseNoCatch(fn2);
    assert.equal(fn2.mock.calls.length, 1);
    assert.ok(out2 instanceof AbstractErrorResult);
    assert.ok(out2.errorDetails instanceof AssertionFailedErrorResultDetails);
    assert.equal(out2.errorDetails.errorCode, 'ERR2');
  });

  test('valueOrThrow throws the Error created by the provided factory for error results', () => {
    const err = new AbstractErrorResult<UserErrorResultDetails>(
      new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' })
    );
    assert.throws(
      () => err.valueOrThrow((e) => new Error(String(e.errorMessage))),
      Error,
    );
  });

  test('valueOrThrow throws custom Error created by factory', () => {
    const err = new AbstractErrorResult<AssertionFailedErrorResultDetails>(
      new AssertionFailedErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'AF', errorMessage: 'assert' })
    );
    assert.throws(
      () => err.valueOrThrow(() => new Error('custom')),
      (thrown: unknown) => {
        assert.ok(thrown instanceof Error);
        assert.equal(thrown.message, 'custom');
        return true;
      },
    );
  });

  test('isX type guards discriminate specific error kinds', () => {
    const a = ResultFactory.apiError({ context, correlationId, log: false }, { title: 't' });
    const af = ResultFactory.assertionFailedError({ context, correlationId, errorInstanceId, log: false }, 'AF', 'm');
    const te = ResultFactory.technicalError({ context, correlationId, errorInstanceId, log: false }, 'TE', 'm');
    const ue = ResultFactory.userError({ context, correlationId, errorInstanceId, log: false }, 'UE', 'm');
    const sc = ResultFactory.shortCircuitedError({ context, correlationId, errorInstanceId, log: false }, 'SC', 'm');

    assert.equal(a.isApiError(), true);
    assert.equal(a.isAssertionFailedError(), false);

    assert.equal(af.isAssertionFailedError(), true);
    assert.equal(af.isTechnicalError(), false);

    assert.equal(te.isTechnicalError(), true);
    assert.equal(te.isUserError(), false);

    assert.equal(ue.isUserError(), true);
    assert.equal(ue.isShortCircuitedError(), false);

    assert.equal(sc.isShortCircuitedError(), true);
    assert.equal(sc.isApiError(), false);
  });
});

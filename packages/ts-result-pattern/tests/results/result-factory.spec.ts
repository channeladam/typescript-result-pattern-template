import assert from 'node:assert/strict';

import { describe, test, beforeEach, afterEach, mock, type Mock } from 'node:test';

// Errors
import { AssertionFailedError } from '../fixtures/test-utilities/test-errors';

// Error Result Details
import { ApiErrorResultDetails } from '../fixtures/test-error-result-details/api-error-result-details';
import { AssertionFailedErrorResultDetails } from '../fixtures/test-error-result-details/assertion-failed-error-result-details';
import { ShortCircuitedErrorResultDetails } from '../fixtures/test-error-result-details/short-circuited-error-result-details';
import { TechnicalErrorResultDetails } from '../fixtures/test-error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from '../fixtures/test-error-result-details/user-error-result-details';

// Results
import { AbstractErrorResult } from '../../src/results/abstract-error-result';

// Factories
import { configureTestResultConstructors } from '../fixtures/test-results-like-promise';
import { Result } from '../fixtures/test-result.types';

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

enum TestErrorCode {
  Api = 'AP',
  AssertionFailed = 'AF',
  Technical = 'TE',
  User = 'UE',
  ShortCircuit = 'SC',
}

const TestErrorCodes = {
  AssertionFailed: 'AF',
  Technical: 'TE',
  UserNumeric: 1001,
  ShortCircuit: 'SC',
} as const;

const assertNoConsoleCalls = () => {
  assert.equal(logSpy.mock.calls.length, 0);
  assert.equal(debugSpy.mock.calls.length, 0);
  assert.equal(infoSpy.mock.calls.length, 0);
  assert.equal(warnSpy.mock.calls.length, 0);
  assert.equal(errorSpy.mock.calls.length, 0);
}

describe('Result - creation helpers', () => {
  test('ok returns singleton for void results and reuses it for undefined', () => {
    const r1 = Result.ok();
    const r2 = Result.ok();
    const r3 = Result.ok(undefined);

    assert.equal(r1, r2);
    assert.equal(r1, r3);
    assert.equal(Object.isFrozen(r1), true);
    assert.equal(r1.isOk, true);
    assert.equal(r1.value, undefined);
  });

  test('apiErrorNoLog returns ApiErrorResult', () => {
    const errorInstanceId = '/x';
    const r = Result.apiErrorNoLog({ context, correlationId }, { title: 'Bad', detail: 'oops', instance: errorInstanceId });
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof ApiErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assertNoConsoleCalls();
  });

  test('apiError logs and returns ApiErrorResult', () => {
    const errorInstanceId = '/x';
    const r = Result.apiError({ context, correlationId },  { title: 'Bad', detail: 'oops', instance: errorInstanceId });
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof ApiErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('apiError with log:false does not log and returns ApiErrorResult', () => {
    const errorInstanceId = '/x';
    const r = Result.apiError({ context, correlationId, errorCode: TestErrorCode.Api, log: false }, { title: 'Bad', detail: 'oops', instance: errorInstanceId });
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof ApiErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assertNoConsoleCalls();
  });

  test('assertionFailedError logs and returns AssertionFailedErrorResult', () => {
    const r = Result.assertionFailedError({ context, correlationId, errorInstanceId }, TestErrorCode.AssertionFailed, 'failed');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof AssertionFailedErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('assertionFailedError with log:false does not log and returns AssertionFailedErrorResult', () => {
    const r = Result.assertionFailedError({ context, correlationId, errorInstanceId, log: false }, TestErrorCodes.AssertionFailed, 'failed');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof AssertionFailedErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assertNoConsoleCalls();
  });

  test('technicalError logs and returns TechnicalErrorResult', () => {
    const r = Result.technicalError({ context, correlationId, errorInstanceId }, TestErrorCodes.Technical, 'boom');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('technicalError with log:false does not log and returns TechnicalErrorResult', () => {
    const r = Result.technicalError({ context, correlationId, errorInstanceId, log: false }, TestErrorCode.Technical, 'boom');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof TechnicalErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assertNoConsoleCalls();
  });

  test('userError logs debug and returns UserErrorResult', () => {
    const r = Result.userError({ context, correlationId, errorInstanceId }, TestErrorCodes.UserNumeric, 'nope');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof UserErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assert.equal(r.errorDetails.errorCode, TestErrorCodes.UserNumeric);
    assert.ok(debugSpy.mock.calls.length > 0);
  });

  test('userError with log:false does not log and returns UserErrorResult', () => {
    const r = Result.userError({ context, correlationId, errorInstanceId, log: false }, TestErrorCode.User, 'nope');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof UserErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assertNoConsoleCalls();
  });

  test('shortCircuitedError logs debug and returns ShortCircuitedErrorResult', () => {
    const r = Result.shortCircuitedError({ context, correlationId, errorInstanceId }, TestErrorCodes.ShortCircuit, 'skip');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof ShortCircuitedErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assert.ok(debugSpy.mock.calls.length > 0);
  });

  test('shortCircuitedError with log:false does not log and returns ShortCircuitedErrorResult', () => {
    const r = Result.shortCircuitedError({ context, correlationId, errorInstanceId, log: false }, TestErrorCode.ShortCircuit, 'skip');
    assert.ok(r instanceof AbstractErrorResult);
    assert.ok(r.errorDetails instanceof ShortCircuitedErrorResultDetails);
    assert.equal(r.errorDetails.correlationId, correlationId);
    assert.equal(r.errorDetails.errorInstanceId, errorInstanceId);
    assertNoConsoleCalls();
  });
});

describe('Result - fromErrorObject', () => {
  test('returns TechnicalErrorResult when value is not an object', () => {
    const out = Result.fromErrorObject({ context }, 'bad');
    assert.equal(out.isError, true);
    assert.ok(out.isTechnicalError());
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });

  test('returns AssertionFailedErrorResult when value is AssertionFailedError', () => {
    const out = Result.fromErrorObject({ context }, new AssertionFailedError('boom'));
    assert.equal(out.isError, true);
    assert.ok(out.isAssertionFailedError());
    assert.ok(out.errorDetails instanceof AssertionFailedErrorResultDetails);
  });

  test('returns TechnicalErrorResult when value is Error', () => {
    const out = Result.fromErrorObject({ context }, new Error('boom'));
    assert.equal(out.isError, true);
    assert.ok(out.isTechnicalError());
    assert.ok(out.errorDetails instanceof TechnicalErrorResultDetails);
  });
});

describe('Result - error result message formatting', () => {
  test('assertionFailedError includes optional params in errorMessage', () => {
    const result = Result.assertionFailedError(
      { context, correlationId, errorInstanceId, log: false },
      TestErrorCodes.AssertionFailed,
      'bad input',
      { detail: 'x' },
    );

    assert.ok(result.errorDetails.errorMessage?.includes('bad input'));
    assert.ok(result.errorDetails.errorMessage?.includes('detail'));
  });
});

describe('Result - all/sequence', () => {
  test('all returns OkResult of array when all results are ok', () => {
    const r = Result.all([
      Result.ok(1),
      Result.ok(2),
      // Result.technicalError({ context, correlationId, errorInstanceId }, TestErrorCode.Technical, 'error'),
      // Result.assertionFailedError({ context, correlationId, errorInstanceId }, TestErrorCode.AssertionFailed, 'error'),
      Result.ok('done'),
    ]);

    if (r.isOk) {
      assert.deepEqual(r.value, [1, 2, 'done']);
    } else {
      assert.fail('should be success');
    }
  });

  test('all returns OkResult of array when all results are ok', async () => {
    const r = await Result.all([
      Promise.resolve(Result.ok(1)),
      Promise.resolve(Result.ok(2)),
      // Promise.resolve(Result.technicalError({ context, correlationId, errorInstanceId }, TestErrorCode.Technical, 'error')),
      // Promise.resolve(Result.assertionFailedError({ context, correlationId, errorInstanceId }, TestErrorCode.AssertionFailed, 'error')),
      Promise.resolve(Result.ok('done')),
    ]);

    if (r.isOk) {
      assert.deepEqual(r.value, [1, 2, 'done']);
    } else {
      assert.fail('should be success');
    }
  });

  test('all accepts a generator (success path)', () => {
    function* results() {
      yield Result.ok(1);
      yield Result.ok(2);
      // yield Result.technicalError({ context, correlationId, errorInstanceId }, TestErrorCode.Technical, 'error');
      // yield Result.assertionFailedError({ context, correlationId, errorInstanceId }, TestErrorCode.AssertionFailed, 'error');
      yield Result.ok('done');
    }

    const r = Result.all(results());

    if (r.isOk) {
      assert.deepEqual(r.value, [1, 2, 'done']);
    } else {
      assert.fail('should be success');
    }
  });

  test('all accepts a generator (success path)', async () => {
    function* results() {
      yield Promise.resolve(Result.ok(1));
      yield Promise.resolve(Result.ok(2));
      // yield Promise.resolve(Result.technicalError({ context, correlationId, errorInstanceId }, TestErrorCode.Technical, 'error'));
      // yield Promise.resolve(Result.assertionFailedError({ context, correlationId, errorInstanceId }, TestErrorCode.AssertionFailed, 'error'));
      yield Promise.resolve(Result.ok('done'));
    }

    const r = await Result.all(results());

    if (r.isOk) {
      assert.deepEqual(r.value, [1, 2, 'done']);
    } else {
      assert.fail('should be success');
    }
  });

  test('all returns OkResult of empty array for empty iterable', () => {
    const r = Result.all([]);

    if (r.isOk) {
      assert.deepEqual(r.value, []);
    } else {
      assert.fail('should be success');
    }
  });

  test('all returns OkResult of empty array for empty iterable', async () => {
    const r = await Result.all([]);

    if (r.isOk) {
      assert.deepEqual(r.value, []);
    } else {
      assert.fail('should be success');
    }
  });

  test('all short-circuits on first error and does not over-iterate', () => {
    const err = Result.userError({ context, correlationId, errorInstanceId, log: false }, 'UE', 'nope');

    function* results() {
      yield Result.ok(1);
      yield err;
      throw new Error('should not iterate past first error');
    }

    const r = Result.all(results());
    assert.equal(r.isError, true);
    assert.equal(r, err);
  });

  test('all short-circuits on first error and does not over-iterate', async () => {
    const err = Result.userError({ context, correlationId, errorInstanceId, log: false }, 'UE', 'nope');

    function* results() {
      yield Promise.resolve(Result.ok(1));
      yield Promise.resolve(err);
      throw new Error('should not iterate past first error');
    }

    const r = await Result.all(results());
    assert.equal(r.isError, true);
    assert.equal(r, err);
  });
});

describe('Result - partition', () => {
  test('splits ok values from error details and preserves order', () => {
    const results = [
      Result.ok(1),
      Result.userError({ context, log: false }, 'UE', 'nope'),
      Result.ok(2),
      Result.technicalError({ context, log: false }, 'TE', 'boom'),
      Result.ok('done')
    ];

    const { values, errors } = Result.partition(results);

    assert.deepEqual(values, [1, 2, 'done']);
    assert.equal(errors.length, 2);
    assert.ok(errors[0] instanceof UserErrorResultDetails);
    assert.ok(errors[1] instanceof TechnicalErrorResultDetails);
  });

  test('partition splits ok values from error details and preserves order', async () => {
    const { values, errors } = await Result.partition([
      Promise.resolve(Result.ok(1)),
      Promise.resolve(Result.userError({ context, log: false }, 'UE', 'nope')),
      Promise.resolve(Result.ok(2)),
      Promise.resolve(Result.technicalError({ context, log: false }, 'TE', 'boom')),
      Promise.resolve(Result.ok('done')),
    ]);

    assert.deepEqual(values, [1, 2, 'done']);
    assert.equal(errors.length, 2);
    assert.ok(errors[0] instanceof UserErrorResultDetails);
    assert.ok(errors[1] instanceof TechnicalErrorResultDetails);
  });

  test('returns empty arrays for empty input', () => {
    const { values, errors } = Result.partition([]);
    assert.deepEqual(values, []);
    assert.deepEqual(errors, []);
  });

  test('partition returns empty arrays for empty input', async () => {
    const { values, errors } = await Result.partition([]);
    assert.deepEqual(values, []);
    assert.deepEqual(errors, []);
  });
});

describe('Result - tryCatchDefault', () => {
  test('returns success when function does not throw', () => {
    const r = Result.tryCatchDefault({ context }, () => 42);
    if (r.isOk) {
      assert.equal(r.value, 42);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns AssertionFailedErrorResult when function throws AssertionFailedError', () => {
    const fn = (): number => {
      throw new AssertionFailedError('bad');
    };
    const r = Result.tryCatchDefault({ context }, fn);
    assert.equal(r.isError, true);
    assert.ok(r.isAssertionFailedError());
    assert.ok(r.errorDetails instanceof AssertionFailedErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('returns TechnicalErrorResult when function throws generic Error', () => {
    const fn = (): number => {
      throw new Error('bad');
    };
    const r = Result.tryCatchDefault({ context }, fn);
    assert.equal(r.isError, true);
    assert.ok(r.isTechnicalError());
    assert.ok(r.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('returns TechnicalErrorResult when function throws non-object value', () => {
    const fn = (): number => {
      // eslint-disable-next-line no-throw-literal
      throw 'bad';
    };
    const r = Result.tryCatchDefault({ context }, fn);
    assert.equal(r.isError, true);
    assert.ok(r.isTechnicalError());
    assert.ok(r.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });
});

describe('Result - tryCatchDefault (async)', () => {
  test('returns success when async function does not throw', async () => {
    const r = await Result.tryCatchDefault({ context }, async () => 42);
    if (r.isOk) {
      assert.equal(r.value, 42);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns TechnicalErrorResultDetails when async function throws generic Error', async () => {
    const r = await Result.tryCatchDefault({ context }, async () => {
      throw new Error('bad');
    });
    assert.equal(r.isError, true);
    assert.ok(r.isTechnicalError());
    assert.ok(r.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });
});

describe('Result - tryCatch (errorFactory)', () => {
  test('returns success when function does not throw (and does not call errorFactory)', () => {
    const r = Result.tryCatch(() => 42, () => {
      return assert.fail('should not call errorFactory');
    });
    if (r.isOk) {
      assert.equal(r.value, 42);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns ErrorResult created by errorFactory when function throws', () => {
    const fn = (): number => {
      throw new Error('bad');
    };
    const r = Result.tryCatch(
      fn,
      (err: unknown) => {
        assert.ok(err instanceof Error);
        return Result.userError({ context, log: false }, 'UE', 'handled');
      },
    );

    assert.equal(r.isError, true);
    assert.ok(r.isUserError());
    assert.ok(r.errorDetails instanceof UserErrorResultDetails);
    assertNoConsoleCalls();
  });
});

describe('Result - wrapDefault', () => {
  test('returns a function that returns success when wrapped function does not throw', () => {
    const fn = (a: number, b: number) => a + b;
    const wrapped = Result.wrapDefault({ context }, fn);
    const r = wrapped(2, 3);
    if (r.isOk) {
      assert.equal(r.value, 5);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns a function that returns AssertionFailedErrorResult when wrapped function throws AssertionFailedError', () => {
    const fn = (): number => {
      throw new AssertionFailedError('bad');
    };
    const wrapped = Result.wrapDefault({ context }, fn);
    const r = wrapped();
    assert.equal(r.isError, true);
    assert.ok(r.isAssertionFailedError());
    assert.ok(r.errorDetails instanceof AssertionFailedErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });

  test('returns a function that returns TechnicalErrorResult when wrapped function throws generic Error', () => {
    const fn = (): number => {
      throw new Error('bad');
    };
    const wrapped = Result.wrapDefault({ context }, fn);
    const r = wrapped();
    assert.equal(r.isError, true);
    assert.ok(r.isTechnicalError());
    assert.ok(r.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });
});

describe('Result - wrapDefault (async)', () => {
  test('returns a function that returns success when wrapped async function does not throw', async () => {
    const fn = async (n: number) => n + 1;
    const wrapped = Result.wrapDefault({ context }, fn);
    const r = await wrapped(41);
    if (r.isOk) {
      assert.equal(r.value, 42);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns a function that returns TechnicalErrorResult when wrapped async function throws', async () => {
    const fn = async () => {
      throw new Error('bad');
    };
    const wrapped = Result.wrapDefault({ context }, fn);
    const r = await wrapped();
    assert.equal(r.isError, true);
    assert.ok(r.isTechnicalError());
    assert.ok(r.errorDetails instanceof TechnicalErrorResultDetails);
    assert.ok(errorSpy.mock.calls.length > 0);
  });
});

describe('Result - wrap (errorFactory)', () => {
  test('returns a function that returns success when wrapped function does not throw (and does not call errorFactory)', () => {
    const fn = (n: number) => n + 1;
    const errorFactory: (err: unknown) => ReturnType<typeof Result.userError> = () => {
      return assert.fail('should not call errorFactory');
    };

    const wrapped = Result.wrap(fn, errorFactory);
    const r = wrapped(41);
    if (r.isOk) {
      assert.equal(r.value, 42);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns a function that returns ErrorResult created by errorFactory when wrapped function throws', () => {
    const fn = (): number => {
      throw new Error('bad');
    };

    let callCount = 0;
    const errorFactory: (err: unknown) => ReturnType<typeof Result.userError> = (err: unknown) => {
      callCount += 1;
      assert.ok(err instanceof Error);
      return Result.userError({ context, log: false }, 'UE', 'handled');
    };

    const wrapped = Result.wrap(fn, errorFactory);
    const r = wrapped();
    assert.equal(callCount, 1);
    assert.equal(r.isError, true);
    assert.ok(r.isUserError());
    assert.ok(r.errorDetails instanceof UserErrorResultDetails);
    assertNoConsoleCalls();
  });
});

describe('Result - wrap (async, errorFactory)', () => {
  test('returns a function that returns success when wrapped async function does not throw (and does not call errorFactory)', async () => {
    const fn = async (n: number) => n + 1;
    const errorFactory: (err: unknown) => ReturnType<typeof Result.userError> = () => {
      return assert.fail('should not call errorFactory');
    };

    const wrapped = Result.wrap(fn, errorFactory);
    const r = await wrapped(41);
    if (r.isOk) {
      assert.equal(r.value, 42);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns a function that returns ErrorResult created by errorFactory when wrapped async function throws', async () => {
    const fn = async () => {
      throw new Error('bad');
    };

    let callCount = 0;
    const errorFactory: (err: unknown) => ReturnType<typeof Result.userError> = (err: unknown) => {
      callCount += 1;
      assert.ok(err instanceof Error);
      return Result.userError({ context, log: false }, 'UE', 'handled');
    };

    const wrapped = Result.wrap(fn, errorFactory);
    const r = await wrapped();
    assert.equal(callCount, 1);
    assert.equal(r.isError, true);
    assert.ok(r.isUserError());
    assert.ok(r.errorDetails instanceof UserErrorResultDetails);
    assertNoConsoleCalls();
  });
});

describe('Result - tryCatch (async, errorFactory)', () => {
  test('returns success when async function does not throw (and does not call errorFactory)', async () => {
    const r = await Result.tryCatch(async () => 42, () => {
      return assert.fail('should not call errorFactory');
    });
    if (r.isOk) {
      assert.equal(r.value, 42);
    } else {
      assert.fail('should be success');
    }
  });

  test('returns ErrorResult created by errorFactory when async function throws', async () => {
    const r = await Result.tryCatch(
      async () => {
        throw new Error('bad');
      },
      () => Result.userError({ context, log: false }, 'UE', 'handled'),
    );

    assert.equal(r.isError, true);
    assert.ok(r.isUserError());
    assert.ok(r.errorDetails instanceof UserErrorResultDetails);
    assertNoConsoleCalls();
  });
});

import assert from 'node:assert/strict';
import { describe, test, mock, beforeEach, afterEach, type Mock } from 'node:test';

// Errors
import { AssertionFailedError } from './assertion-failed-error';
import { UnreachableError } from './unreachable-error';

// Utilities
import { ErrorUtils } from './error.utilities';
import { LogThrow } from './log-throw.utilities';

let errorSpy: Mock<(typeof console)['error']>;

beforeEach(() => {
  errorSpy = mock.method(console, 'error', () => undefined);
});

afterEach(() => {
  mock.restoreAll();
});

describe('LogThrow', () => {
  test('throwAssertionFailedError logs and throws AssertionFailedError', () => {
    assert.throws(
      () => LogThrow.assertionFailedError({ context: ['Err'] }, 'boom', { extra: true }),
      AssertionFailedError,
    );
    assert.ok(errorSpy.mock.calls.length > 0);
  });
});

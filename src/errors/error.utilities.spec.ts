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

describe('ErrorUtils', () => {
  test('createErrorInstanceId returns formatted value', () => {
    const value = ErrorUtils.createErrorInstanceId();
    assert.match(value, /^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });

  test('toErrorString handles strings', () => {
    assert.equal(ErrorUtils.toErrorString('boom'), 'boom');
  });

  test('toErrorString handles Error instances', () => {
    const err = new Error('boom');
    const output = ErrorUtils.toErrorString(err);
    const parsed = JSON.parse(output) as Record<string, unknown>;
    assert.equal(parsed.message, 'boom');
    assert.equal(parsed.name, 'Error');
  });

  test('toErrorString handles objects and fallbacks', () => {
    const output = ErrorUtils.toErrorString({ key: 'value' });
    assert.equal(output, JSON.stringify({ key: 'value' }));
  });

  test('toErrorString handles circular objects', () => {
    const circular: Record<string, unknown> = { name: 'circular' };
    circular.self = circular;
    const output = ErrorUtils.toErrorString(circular);
    assert.equal(output, '[object Object]');
  });

  test('throwUnreachableError throws UnreachableError', () => {
    assert.throws(
      () => ErrorUtils.throwUnreachableError(),
      UnreachableError,
    );
  });
});

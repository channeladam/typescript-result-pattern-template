import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Errors
import { AssertionFailedError } from './assertion-failed-error';
import { UnreachableError } from './unreachable-error';

describe('Error classes', () => {
  test('AssertionFailedError isInstance detects instances', () => {
    const err = new AssertionFailedError('boom');
    assert.equal(AssertionFailedError.isInstance(err), true);
    assert.equal(AssertionFailedError.isInstance(new Error('nope')), false);
  });

  test('UnreachableError isInstance detects instances', () => {
    const err = new UnreachableError();
    assert.equal(UnreachableError.isInstance(err), true);
    assert.equal(UnreachableError.isInstance(new Error('nope')), false);
  });
});

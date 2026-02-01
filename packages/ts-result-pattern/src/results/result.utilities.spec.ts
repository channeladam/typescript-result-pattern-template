import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Utilities
import { ResultUtils } from './result.utilities';

// Types
import { Result } from './result.types';

describe('ResultUtils', () => {
  test('isSyncResult returns true for sync results', () => {
    const res = Result.ok(1);

    assert.equal(ResultUtils.isSyncResult(res), true);
    assert.equal(ResultUtils.isAsyncResult(res), false);
  });

  test('isAsyncResult returns true for async results', () => {
    const res = Promise.resolve(Result.ok(1));

    assert.equal(ResultUtils.isSyncResult(res), false);
    assert.equal(ResultUtils.isAsyncResult(res), true);
  });

  test('isAsyncResult returns true for async result helpers', () => {
    const res = Result.tryCatchDefault({ context: ['ResultUtils'] }, async () => 42);

    assert.equal(ResultUtils.isAsyncResult(res), true);
  });
});

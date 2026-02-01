import assert from 'node:assert/strict';

import { describe, test } from 'node:test';

// Utilities
import { StringUtils } from '../../src/strings/string.utilities';

describe('StringUtils', () => {
  test('isString handles primitive strings', () => {
    assert.equal(StringUtils.isString('hello'), true);
  });

  test('isString handles String objects', () => {
    assert.equal(StringUtils.isString(new String('hello')), true);
  });

  test('isString returns false for non-strings', () => {
    assert.equal(StringUtils.isString(123), false);
    assert.equal(StringUtils.isString({ value: 'x' }), false);
    assert.equal(StringUtils.isString(undefined), false);
  });
});

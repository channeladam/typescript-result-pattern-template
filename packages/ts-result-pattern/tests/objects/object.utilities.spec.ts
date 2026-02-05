import assert from 'node:assert/strict';

import { describe, test } from 'node:test';

// Utilities
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';

class Sample {
  value = 1;
}

const asyncFn = async () => 1;
const syncFn = () => 1;

describe('ObjectUtils', () => {
  test('isNullOrUndefined returns true only for null or undefined', () => {
    assert.equal(ObjectUtils.isNullOrUndefined(null), true);
    assert.equal(ObjectUtils.isNullOrUndefined(undefined), true);
    assert.equal(ObjectUtils.isNullOrUndefined(0), false);
    assert.equal(ObjectUtils.isNullOrUndefined(''), false);
  });

  test('isTypeOfUndefined returns true only for undefined', () => {
    assert.equal(ObjectUtils.isTypeOfUndefined(undefined), true);
    assert.equal(ObjectUtils.isTypeOfUndefined(null), false);
  });

  test('isTypeOfFunction detects functions', () => {
    assert.equal(ObjectUtils.isTypeOfFunction(syncFn), true);
    assert.equal(ObjectUtils.isTypeOfFunction(asyncFn), true);
    assert.equal(ObjectUtils.isTypeOfFunction(123), false);
  });

  test('isAsyncFunction detects async functions', () => {
    assert.equal(ObjectUtils.isAsyncFunction(asyncFn), true);
    assert.equal(ObjectUtils.isAsyncFunction(syncFn), false);
    assert.equal(ObjectUtils.isAsyncFunction(() => Promise.resolve(1)), false);
  });

  test('isTypeOfObject excludes null and matches objects', () => {
    assert.equal(ObjectUtils.isTypeOfObject({}), true);
    assert.equal(ObjectUtils.isTypeOfObject([]), true);
    assert.equal(ObjectUtils.isTypeOfObject(null), false);
    assert.equal(ObjectUtils.isTypeOfObject('x'), false);
  });

  test('isInstanceOf detects matching instances', () => {
    const instance = new Sample();
    assert.equal(ObjectUtils.isInstanceOf(Sample, instance), true);
    assert.equal(ObjectUtils.isInstanceOf(Sample, null), false);
    assert.equal(ObjectUtils.isInstanceOf(Sample, undefined), false);
    assert.equal(ObjectUtils.isInstanceOf(Sample, {}), false);
  });

  test('isPromiseLike detects promises and thenables', () => {
    const thenable = { then: () => undefined };
    assert.equal(ObjectUtils.isPromiseLike(Promise.resolve(1)), true);
    assert.equal(ObjectUtils.isPromiseLike(thenable), true);
    assert.equal(ObjectUtils.isPromiseLike({}), false);
  });
});

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Utilities
import { LogMessageUtils } from './log-message.utilities';

describe('LogMessageUtils', () => {
  test('formatLogPropertiesCallerContext returns string when provided', () => {
    assert.equal(LogMessageUtils.formatLogPropertiesCallerContext('Direct'), 'Direct');
  });

  test('formatLogPropertiesCallerContext formats context arrays', () => {
    const formatted = LogMessageUtils.formatLogPropertiesCallerContext({ context: ['Domain', 'Service'] });
    assert.equal(formatted, 'Domain.Service');
  });

  test('formatStandardCallerContext returns UNKNOWN CONTEXT when empty', () => {
    assert.equal(LogMessageUtils.formatStandardCallerContext(undefined), 'UNKNOWN CONTEXT');
    assert.equal(LogMessageUtils.formatStandardCallerContext([]), 'UNKNOWN CONTEXT');
  });

  test('formatStandardCallerContext joins context parts', () => {
    assert.equal(LogMessageUtils.formatStandardCallerContext(['A', 'B', 'C']), 'A.B.C');
  });
});

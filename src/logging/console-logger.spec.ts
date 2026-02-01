import assert from 'node:assert/strict';
import { describe, test, mock, beforeEach, afterEach, type Mock } from 'node:test';

// Logger
import { ConsoleLogger } from './console-logger';

let logSpy: Mock<(typeof console)['log']>;
let debugSpy: Mock<(typeof console)['debug']>;
let infoSpy: Mock<(typeof console)['info']>;
let warnSpy: Mock<(typeof console)['warn']>;
let errorSpy: Mock<(typeof console)['error']>;

beforeEach(() => {
  logSpy = mock.method(console, 'log', () => undefined);
  debugSpy = mock.method(console, 'debug', () => undefined);
  infoSpy = mock.method(console, 'info', () => undefined);
  warnSpy = mock.method(console, 'warn', () => undefined);
  errorSpy = mock.method(console, 'error', () => undefined);
});

afterEach(() => {
  mock.restoreAll();
});

describe('ConsoleLogger', () => {
  test('logRaw forwards to console.log', () => {
    const logger = new ConsoleLogger();
    logger.logRaw('hello');
    assert.equal(logSpy.mock.calls.length, 1);
    assert.deepEqual(logSpy.mock.calls[0]?.arguments, ['hello']);
  });

  test('log includes prefix and correlation identifiers', () => {
    const logger = new ConsoleLogger();
    logger.log({ context: ['Domain', 'Service'], correlationId: 'corr', errorInstanceId: 'err' }, 'msg');

    const call = logSpy.mock.calls[0];
    assert.ok(call);
    const message = String(call.arguments[0]);
    assert.match(message, /LOG: Domain\.Service/);
    assert.match(message, /CorrelationId: corr/);
    assert.match(message, /ErrorInstanceId: err/);
    assert.match(message, /msg/);
  });

  test('start and end log info entries', () => {
    const logger = new ConsoleLogger();
    logger.start({ context: ['Domain', 'Start'] }, 'begin');
    logger.end({ context: ['Domain', 'End'] }, 'finish');

    assert.equal(infoSpy.mock.calls.length, 2);
    assert.match(String(infoSpy.mock.calls[0]?.arguments[0]), /START: Domain\.Start/);
    assert.match(String(infoSpy.mock.calls[1]?.arguments[0]), /END: Domain\.End/);
  });

  test('debug, success, info, warn, error log to correct console functions', () => {
    const logger = new ConsoleLogger();
    logger.debug('Debug', 'message');
    logger.success('Success', 'message');
    logger.info('Info', 'message');
    logger.warn('Warn', 'message');
    logger.error('Error', 'message');

    assert.equal(debugSpy.mock.calls.length, 1);
    assert.equal(infoSpy.mock.calls.length, 2);
    assert.equal(warnSpy.mock.calls.length, 1);
    assert.equal(errorSpy.mock.calls.length, 1);
  });

  test('technicalError, apiError, assertionFailed log to console.error', () => {
    const logger = new ConsoleLogger();
    logger.technicalError('Tech', new Error('boom'));
    logger.apiError('Api', { title: 'Bad', detail: 'oops', instance: '/x' });
    logger.assertionFailed('Assert', 'failed');

    assert.equal(errorSpy.mock.calls.length, 3);
  });
});

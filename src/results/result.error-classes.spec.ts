import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Types
import { type HttpApiProblemDetails, HttpStatusCode } from '../apis/http.ietf.types';

// Error Result Details
import { ApiErrorResultDetails } from './error-result-details/api-error-result-details';
import { AssertionFailedErrorResultDetails } from './error-result-details/assertion-failed-error-result-details';
import { ShortCircuitedErrorResultDetails } from './error-result-details/short-circuited-error-result-details';
import { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from './error-result-details/user-error-result-details';
import { LogMessageUtils } from '../logging/log-message.utilities';

const context = ['Domain', 'App', 'Service', 'op'];
const correlationId = 'corr-1';
const errorInstanceId = 'err-1';

describe('Error Result Classes', () => {
  test('CustomAbstractErrorResultDetails.formatErrorResult returns formatted string', () => {
    const err = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    const s = err.formatErrorResult();
    const formattedContext = LogMessageUtils.formatStandardCallerContext(context);
    assert.equal(s, `${formattedContext} - TE - boom`);
  });

  test('CustomAbstractErrorResultDetails.formatErrorResult supports numeric errorCode', () => {
    const err = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 1001, errorMessage: 'boom' });
    const s = err.formatErrorResult();
    const formattedContext = LogMessageUtils.formatStandardCallerContext(context);
    assert.equal(s, `${formattedContext} - 1001 - boom`);
  });

  test('AssertionFailedErrorResultDetails basic shape', () => {
    const err = new AssertionFailedErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'AF', errorMessage: 'failed' });
    assert.equal(err.discriminantTag, 'AssertionFailedError');
    assert.equal(err.errorCode, 'AF');
    assert.equal(err.errorMessage, 'failed');
    assert.equal(err.context, context);
    assert.equal(err.correlationId, correlationId);
    assert.equal(err.errorInstanceId, errorInstanceId);
    assert.equal(AssertionFailedErrorResultDetails.isInstance(err), true);
  });

  test('TechnicalErrorResultDetails basic shape', () => {
    const err = new TechnicalErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'TE', errorMessage: 'boom' });
    assert.equal(err.discriminantTag, 'TechnicalError');
    assert.equal(err.correlationId, correlationId);
    assert.equal(err.errorInstanceId, errorInstanceId);
    assert.equal(TechnicalErrorResultDetails.isInstance(err), true);
  });

  test('UserErrorResultDetails basic shape', () => {
    const err = new UserErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'UE', errorMessage: 'nope' });
    assert.equal(err.discriminantTag, 'UserError');
    assert.equal(err.correlationId, correlationId);
    assert.equal(err.errorInstanceId, errorInstanceId);
    assert.equal(UserErrorResultDetails.isInstance(err), true);
  });

  test('ShortCircuitedErrorResultDetails basic shape', () => {
    const err = new ShortCircuitedErrorResultDetails({ context, correlationId, errorInstanceId, errorCode: 'SC', errorMessage: 'skipped' });
    assert.equal(err.discriminantTag, 'ShortCircuitedError');
    assert.equal(err.correlationId, correlationId);
    assert.equal(err.errorInstanceId, errorInstanceId);
    assert.equal(ShortCircuitedErrorResultDetails.isInstance(err), true);
  });

  test('ApiErrorResultDetails uses title as error message', () => {
    const details: HttpApiProblemDetails = {
      type: 'about:test',
      title: 'Bad Request',
      status: HttpStatusCode.BadInvalidRequest400,
      detail: 'Invalid',
      instance: '/x'
    };
    const err = new ApiErrorResultDetails({ context, correlationId }, details);
    assert.equal(err.discriminantTag, 'ApiError');
    assert.equal(ApiErrorResultDetails.isInstance(err), true);
    // message is title or detail
    assert.equal(err.errorMessage, 'Bad Request');
    assert.equal(err.correlationId, correlationId);
    assert.equal(err.errorInstanceId, details.instance);
  });

  test('ErrorInstanceId is auto-generated when not provided', () => {
    const err = new TechnicalErrorResultDetails({ context, correlationId, errorCode: 'TE', errorMessage: 'boom' });
    const generated1 = err.errorInstanceId;
    const generated2 = err.errorInstanceId;

    assert.ok(typeof generated1 === 'string');
    assert.ok(generated1 && generated1.length > 0);
    assert.equal(generated1, generated2);
    assert.match(generated1, /^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });

  test('Lazy errorInstanceId getter is invoked as part of JSON serialization', () => {
    const err = new TechnicalErrorResultDetails({ context, correlationId, errorCode: 'TE', errorMessage: 'boom' });

    const jsonBefore = JSON.stringify(err);
    assert.match(jsonBefore, /errorInstanceId/);

    const generated = err.errorInstanceId;
    assert.ok(typeof generated === 'string');
    assert.match(generated, /^[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    const jsonAfter = JSON.stringify(err);
    assert.match(jsonAfter, new RegExp(`\\"errorInstanceId\\":\\"${generated}\\"`));

    assert.equal(jsonBefore, jsonAfter);
  });

  test('Error details can be serialized and deserialized into an equivalent instance', () => {
    const err = new TechnicalErrorResultDetails({ context, correlationId, errorCode: 'TE', errorMessage: 'boom' });
    const json = JSON.stringify(err);
    const parsed = JSON.parse(json) as Record<string, unknown>;

    const deserialized = new TechnicalErrorResultDetails({
      context: parsed.context as typeof context,
      correlationId: parsed.correlationId as string,
      errorCode: parsed.errorCode as string,
      errorMessage: parsed.errorMessage as string,
      errorInstanceId: parsed.errorInstanceId as string,
    });

    assert.deepEqual(deserialized.context, err.context);
    assert.equal(deserialized.correlationId, err.correlationId);
    assert.equal(deserialized.errorCode, err.errorCode);
    assert.equal(deserialized.errorMessage, err.errorMessage);
    assert.equal(deserialized.errorInstanceId, err.errorInstanceId);
  });
});

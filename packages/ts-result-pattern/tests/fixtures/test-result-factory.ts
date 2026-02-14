// Types
import type { NotError } from 'ts-result-pattern/src/objects/object.types';
import type { ApiErrorResultFactoryOptionsWithoutLogging, ApiErrorResultFactoryOptions, ErrorCode, DefaultErrorResultFactoryOptions, ErrorResultDetailsConstructorOptions } from './test-error-result-details.types';
import type { TestStandardApiErrorResponse } from './test-utilities/test-api.types';

// Errors
import { AssertionFailedError } from './test-utilities/test-errors';

// Error Result Details
import { ApiErrorResultDetails } from './test-error-result-details/api-error-result-details';
import { AssertionFailedErrorResultDetails } from './test-error-result-details/assertion-failed-error-result-details';
import { ShortCircuitedErrorResultDetails } from './test-error-result-details/short-circuited-error-result-details';
import { TechnicalErrorResultDetails } from './test-error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from './test-error-result-details/user-error-result-details';

// Results
import { ResultFactory, type ErrorMessageOrObject, type LogPropertiesObject } from 'ts-result-pattern';
import { DefinedResultFactory } from 'ts-result-pattern/src/results/define-result-factory';
import { TestErrorResult } from './test-error-result';
import { TestOkResult } from './test-ok-result';

// Utilities
import { LOG } from './test-utilities/test-logging.utilities';
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';
import { TestErrorUtils } from './test-utilities/test-error.utilities';

const classContext = 'TestResultFactory';

/**
 * Test-specific Result factory with custom error helpers.
 */
export class TestResultFactory extends DefinedResultFactory<
  typeof TestOkResult,
  typeof TestErrorResult,
  AssertionFailedErrorResultDetails | TechnicalErrorResultDetails
> {
  constructor() {
    super({
      okResultCtor: TestOkResult,
      errorResultCtor: TestErrorResult,
      fromErrorObject: (logProperties: LogPropertiesObject, err: unknown) => this._fromErrorObjectImpl(logProperties, err),
    });
  }

  private _fromErrorObjectImpl(logProperties: LogPropertiesObject, err: unknown): TestErrorResult<AssertionFailedErrorResultDetails | TechnicalErrorResultDetails> {
    if (ObjectUtils.isNullOrUndefined(err) || !ObjectUtils.isTypeOfObject(err)) {
      return this.technicalError(logProperties, /* errorCode */ undefined, TestErrorUtils.toErrorString(err));
    }

    if (AssertionFailedError.isInstance(err)) {
      return this.assertionFailedError(logProperties, /* errorCode */ undefined, err);
    }

    return this.technicalError(logProperties, /* errorCode */ undefined, TestErrorUtils.toErrorString(err));
  }

  private _createTestErrorResultConstructorOptions(
    options: DefaultErrorResultFactoryOptions,
    errorCode: ErrorCode | undefined,
    errorMessageOrObject: ErrorMessageOrObject,
    optionalParams: NotError<unknown>[]
  ): ErrorResultDetailsConstructorOptions {
    let formattedMessage = TestErrorUtils.toErrorString(errorMessageOrObject);
    if (optionalParams?.length > 0) {
      formattedMessage += ` - ${TestErrorUtils.toErrorString(optionalParams)}`;
    }

    return {
      context: options.context,
      errorInstanceId: options.errorInstanceId,
      errorMessage: formattedMessage,
      errorCode,
      correlationId: options.correlationId,
    };
  }

  /**
   * Creates a Result Pattern `Result` from the given error object (and logs at the Error level).
   */
  fromErrorObject(logProperties: LogPropertiesObject, err: unknown): TestErrorResult<AssertionFailedErrorResultDetails | TechnicalErrorResultDetails> {
    if (ObjectUtils.isNullOrUndefined(err) || !ObjectUtils.isTypeOfObject(err)) {
      return this.technicalError(logProperties, /* errorCode */ undefined, TestErrorUtils.toErrorString(err));
    }

    if (AssertionFailedError.isInstance(err)) {
      return this.assertionFailedError(logProperties, /* errorCode */ undefined, err);
    }

    return this.technicalError(logProperties, /* errorCode */ undefined, TestErrorUtils.toErrorString(err));
  }

  /**
   * Creates a Result Pattern TestErrorResult with ApiErrorResultDetails (does not log).
   */
  apiErrorNoLog(options: ApiErrorResultFactoryOptionsWithoutLogging, errorDetails: TestStandardApiErrorResponse): TestErrorResult<ApiErrorResultDetails> {
    return new TestErrorResult<ApiErrorResultDetails>(new ApiErrorResultDetails(options, errorDetails));
  }

  /**
   * Creates a Result Pattern TestErrorResult with ApiErrorResultDetails (and logs at the Error level if options.log is not false).
   * NOTE: Only call this if you have already inspected the HTTP status code and error details and you are sure that you want to log the API error for the support team to investigate.
   */
  apiError(options: ApiErrorResultFactoryOptions, errorDetails: TestStandardApiErrorResponse): TestErrorResult<ApiErrorResultDetails> {
    if (options.log !== false) {
      const contextPrefix = `${classContext} - ApiErrorResult`;
      const amendedOptions = {
        ...options,
        context: options.context ? [contextPrefix, ...options.context] : [contextPrefix],
      };
      const amendedParams = [`ErrorCode: ${options.errorCode}`];
      LOG.apiError(amendedOptions, errorDetails, ...amendedParams);
    }

    return new TestErrorResult<ApiErrorResultDetails>(new ApiErrorResultDetails(options, errorDetails));
  }

  /**
   * Creates a Result Pattern TestErrorResult with AssertionFailedErrorResultDetails (and logs at the Error level if options.log is not false).
   */
  assertionFailedError(
    options: DefaultErrorResultFactoryOptions,
    errorCode: ErrorCode | undefined,
    assertionFailedErrorMessageOrObject: ErrorMessageOrObject,
    ...optionalParams: NotError<unknown>[]
  ): TestErrorResult<AssertionFailedErrorResultDetails> {
    if (options.log !== false) {
      const contextPrefix = `${classContext} - AssertionFailedTestErrorResult`;
      const amendedOptions = {
        ...options,
        context: options.context ? [contextPrefix, ...options.context] : [contextPrefix],
      };
      const amendedParams = [`ErrorCode: ${errorCode}`, ...optionalParams];
      LOG.assertionFailed(amendedOptions, assertionFailedErrorMessageOrObject, ...amendedParams);
    }

    const createOptions = this._createTestErrorResultConstructorOptions(options, errorCode, assertionFailedErrorMessageOrObject, optionalParams);
    return new TestErrorResult<AssertionFailedErrorResultDetails>(new AssertionFailedErrorResultDetails(createOptions));
  }

  /**
   * Creates a Result Pattern TestErrorResult with TechnicalErrorResultDetails (and logs at the Error level if options.log is not false).
   */
  technicalError(
    options: DefaultErrorResultFactoryOptions,
    errorCode: ErrorCode | undefined,
    technicalErrorMessageOrObject: ErrorMessageOrObject,
    ...optionalParams: NotError<unknown>[]
  ): TestErrorResult<TechnicalErrorResultDetails> {
    if (options.log !== false) {
      const contextPrefix = `${classContext} - TechnicalTestErrorResult`;
      const amendedOptions = {
        ...options,
        context: options.context ? [contextPrefix, ...options.context] : [contextPrefix],
      };
      const amendedParams = [`ErrorCode: ${errorCode}`, ...optionalParams];
      LOG.technicalError(amendedOptions, technicalErrorMessageOrObject, ...amendedParams);
    }

    const createOptions = this._createTestErrorResultConstructorOptions(options, errorCode, technicalErrorMessageOrObject, optionalParams);
    return new TestErrorResult<TechnicalErrorResultDetails>(new TechnicalErrorResultDetails(createOptions));
  }

  /**
   * Creates a Result Pattern TestErrorResult with UserErrorResultDetails (and logs at the Debug level if options.log is not false).
   */
  userError(
    options: DefaultErrorResultFactoryOptions,
    errorCode: ErrorCode | undefined,
    userErrorMessageOrObject: ErrorMessageOrObject
  ): TestErrorResult<UserErrorResultDetails> {
    if (options.log !== false) {
      const contextPrefix = `${classContext} - UserTestErrorResult`;
      const amendedOptions = {
        ...options,
        context: options.context ? [contextPrefix, ...options.context] : [contextPrefix],
      };
      const amendedParams = [`ErrorCode: ${errorCode}`];
      LOG.debug(amendedOptions, userErrorMessageOrObject, ...amendedParams);
    }

    const createOptions = this._createTestErrorResultConstructorOptions(options, errorCode, userErrorMessageOrObject, []);
    return new TestErrorResult<UserErrorResultDetails>(new UserErrorResultDetails(createOptions));
  }

  /**
   * Creates a Result Pattern TestErrorResult with ShortCircuitedErrorResultDetails (and logs at the Debug level if options.log is not false).
   */
  shortCircuitedError(
    options: DefaultErrorResultFactoryOptions,
    errorCode: ErrorCode | undefined,
    shortCircuitedErrorMessageOrObject: ErrorMessageOrObject
  ): TestErrorResult<ShortCircuitedErrorResultDetails> {
    if (options.log !== false) {
      const contextPrefix = `${classContext} - ShortCircuitedTestErrorResult`;
      const amendedOptions = {
        ...options,
        context: options.context ? [contextPrefix, ...options.context] : [contextPrefix],
      };
      const amendedParams = [`ErrorCode: ${errorCode}`];
      LOG.debug(amendedOptions, shortCircuitedErrorMessageOrObject, ...amendedParams);
    }

    const createOptions = this._createTestErrorResultConstructorOptions(options, errorCode, shortCircuitedErrorMessageOrObject, []);
    return new TestErrorResult<ShortCircuitedErrorResultDetails>(new ShortCircuitedErrorResultDetails(createOptions));
  }

  /**
   * Combines multiple results into a single result containing an array of values.
   */
  all = ResultFactory.all;

  /**
   * Partitions results into ok values and error results.
   */
  partition = ResultFactory.partition;
}

// Types
import type { TestStandardLogProperties } from "./test-utilities/test-logging.types";

// Results
import type { Result } from "./test-result.types";
import type { TestErrorResult } from "./test-error-result";

// Error Result Details
import type { ApiErrorResultDetails } from "./test-error-result-details/api-error-result-details";
import type { AssertionFailedErrorResultDetails } from "./test-error-result-details/assertion-failed-error-result-details";
import type { ShortCircuitedErrorResultDetails } from "./test-error-result-details/short-circuited-error-result-details";
import type { TechnicalErrorResultDetails } from "./test-error-result-details/technical-error-result-details";
import type { UserErrorResultDetails } from "./test-error-result-details/user-error-result-details";

// /**
//  * Union of all error result details types used by the test Result factory.
//  */
// export type AllErrorResultDetails =
//   | ApiErrorResultDetails
//   | AssertionFailedErrorResultDetails
//   | TechnicalErrorResultDetails
//   | ShortCircuitedErrorResultDetails
//   | UserErrorResultDetails;

/**
 * * Constant values for all the error result details discriminant tags.
 */
export const ErrorResultDetailsDiscriminantTags = {
  ApiError: "ApiError",
  AssertionFailedError: "AssertionFailedError",
  TechnicalError: "TechnicalError",
  UserError: "UserError",
  ShortCircuitedError: "ShortCircuitedError",
} as const;


/**
 * Mixin interface for Error Result Details type narrowings.
 */
export type WithErrorResultDetailsTypeNarrowing = {
  isApiError(): this is TestErrorResult<ApiErrorResultDetails>;
  isAssertionFailedError(): this is TestErrorResult<AssertionFailedErrorResultDetails>;
  isTechnicalError(): this is TestErrorResult<TechnicalErrorResultDetails>;
  isUserError(): this is TestErrorResult<UserErrorResultDetails>;
  isShortCircuitedError(): this is TestErrorResult<ShortCircuitedErrorResultDetails>;
};

/**
 * A type for all the error result details discriminant tags.
 */
export type ErrorResultDetailsDiscriminantTag = typeof ErrorResultDetailsDiscriminantTags[keyof typeof ErrorResultDetailsDiscriminantTags];

/**
 * A code that represents the error.
 */
export type ErrorCode = string | number;

/**
 * Common core properties for creating `error result details`. 
 */
type ErrorResultDetailsConstructorOptionsCore = {
  /**
   * A code that represents the error.
   */
  errorCode?: ErrorCode | undefined;

  /** 
   * Human-readable description of the error.
   */
  errorMessage?: string | undefined;
};

/**
 * Options for creating an `error result details`.
 */
export type ErrorResultDetailsConstructorOptions = ErrorResultDetailsConstructorOptionsCore & TestStandardLogProperties;

/**
 * Options for logging when creating an `error` result in the Result Factory.
 */
export type ErrorResultFactoryLoggingOptions = {
  /**
   * Whether to write to the log.
   */
  log?: boolean;
};

/**
 * All default options for creating an `error` result in the Result Factory (with logging).
 */
export type DefaultErrorResultFactoryOptions = TestStandardLogProperties & ErrorResultFactoryLoggingOptions;

/**
 * A convenience type for `Result` with an `ApiErrorResultDetails` error details.
 */
export type ApiResult<TOkValue> = Result<TOkValue, ApiErrorResultDetails>;

/**
 * Options for creating an `api error` result in the Result Factory.
 * NOTE: The HttpApiProblemDetails type contains an instanceId and the title which maps to errorInstanceId and errorMessage.
 */
export type ApiErrorResultConstructorOptions = Omit<ErrorResultDetailsConstructorOptionsCore, 'errorInstanceId' | 'errorMessage'> & TestStandardLogProperties;

/**
 * Options for creating an `api error` result in the Result Factory (with logging).
 * NOTE: The HttpApiProblemDetails type contains an instanceId and the title which maps to errorInstanceId and errorMessage.
 */
export type ApiErrorResultFactoryOptions = ApiErrorResultConstructorOptions & ErrorResultFactoryLoggingOptions;

/**
 * Options for creating an `api error` result in the Result Factory (without performing logging).
 * NOTE: The HttpApiProblemDetails type contains an instanceId and the title which maps to errorInstanceId and errorMessage.
 */
export type ApiErrorResultFactoryOptionsWithoutLogging = ApiErrorResultConstructorOptions;

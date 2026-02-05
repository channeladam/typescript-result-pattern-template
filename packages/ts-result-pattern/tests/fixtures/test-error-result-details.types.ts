import type { Result } from "ts-result-pattern";
import type { ApiErrorResultDetails } from "./test-error-result-details/api-error-result-details";
import type { TestStandardLogProperties } from "./test-utilities/test-logging.types";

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

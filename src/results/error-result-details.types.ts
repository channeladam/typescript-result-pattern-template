// Types
import { type AbstractErrorResultDetails, type MatchCatchDefaultHandlers, type MatchCatchHandlers, type MatchHandlers, type Result } from "ts-result-pattern";
import type { StandardLogProperties } from "../logging/logging.types";

// Error Result Details
import type { ApiErrorResultDetails } from "./error-result-details/api-error-result-details";
import type { AssertionFailedErrorResultDetails } from "./error-result-details/assertion-failed-error-result-details";
import type { ShortCircuitedErrorResultDetails } from "./error-result-details/short-circuited-error-result-details";
import type { TechnicalErrorResultDetails } from "./error-result-details/technical-error-result-details";
import type { UserErrorResultDetails } from "./error-result-details/user-error-result-details";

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
 * Match handlers for all the error details classes.
 */
export interface CustomErrorDetailsMatchHandlers<TErrorDetails extends AbstractErrorResultDetails, TErrorReturn> {
  apiError?: (error: Extract<TErrorDetails, ApiErrorResultDetails>) => TErrorReturn;
  assertionFailedError?: (error: Extract<TErrorDetails, AssertionFailedErrorResultDetails>) => TErrorReturn;
  technicalError?: (error: Extract<TErrorDetails, TechnicalErrorResultDetails>) => TErrorReturn;
  userError?: (error: Extract<TErrorDetails, UserErrorResultDetails>) => TErrorReturn;
  shortCircuitedError?: (error: Extract<TErrorDetails, ShortCircuitedErrorResultDetails>) => TErrorReturn;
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
 * Options for creating an `error result details`.
 */
export type ErrorResultDetailsConstructorOptions = StandardLogProperties & {
  /**
   * A code that represents the error.
   */
  errorCode?: ErrorCode | undefined;

  /** 
   * Human-readable description of the error.
   */
  errorMessage?: string | undefined;
}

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
export type DefaultErrorResultFactoryOptions = StandardLogProperties & ErrorResultFactoryLoggingOptions;

/**
 * A symbol that represents a non-routed error result details.
 */
export const ERROR_RESULT_DETAILS_NOT_ROUTED = Symbol('ErrorResultDetails.NOT_ROUTED');

/**
 * Match handlers for a `Result`.
 */
export type CustomMatchHandlers<TOkValue, TErrorDetails extends AbstractErrorResultDetails, TNextOkValue, TErrorReturn> =
  MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> &
  CustomErrorDetailsMatchHandlers<TErrorDetails, TErrorReturn>;

/**
 * Match handlers for a `Result` with a default error result factory.
 */
export type CustomMatchCatchDefaultHandlers<TOkValue, TErrorDetails extends AbstractErrorResultDetails, TNextOkValue, TErrorReturn> =
  MatchCatchDefaultHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> &
  CustomErrorDetailsMatchHandlers<TErrorDetails, TErrorReturn>;

/**
 * Match handlers for a `Result` with a custom error result factory.
 */
export type CustomMatchCatchHandlers<
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails,
  TNextOkValue,
  TNextErrorDetails extends AbstractErrorResultDetails,
  TOnErrorReturn
> = MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn> &
    CustomErrorDetailsMatchHandlers<TErrorDetails, TOnErrorReturn>;

// /**
//  * All default options for creating an `error` result in the Result Factory (without performing logging).
//  */
// export type DefaultErrorResultFactoryOptionsWithoutLogging = StandardLogPropertiesCore;

/**
 * A convenience type for `Result` with an `ApiErrorResultDetails` error details.
 */
export type ApiResult<TOkValue> = Result<TOkValue, ApiErrorResultDetails>;

/**
 * Options for creating an `api error` result in the Result Factory.
 * NOTE: The HttpApiProblemDetails type contains an instanceId and the title which maps to errorInstanceId and errorMessage.
 */
export type ApiErrorResultConstructorOptions = Omit<ErrorResultDetailsConstructorOptions, 'errorInstanceId' | 'errorMessage'>;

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

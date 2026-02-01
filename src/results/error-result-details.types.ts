import { type Result, StandardErrorResultDetailsDiscriminantTags, type StandardErrorResultDetailsDiscriminantTag, type StandardLogPropertiesCore } from "ts-result-pattern";
import type { ApiErrorResultDetails } from "./error-result-details/api-error-result-details";
import type { AssertNever } from "ts-result-pattern/src/objects/object.types";

/**
 * Standard error result details discriminant tags.
 */
export const CustomErrorResultDetailsDiscriminantTags = {
  ApiError: "ApiError",
} as const;

/**
 * A type for all the custom error result details discriminant tags.
 */
export type CustomErrorResultDetailsDiscriminantTag = typeof CustomErrorResultDetailsDiscriminantTags[keyof typeof CustomErrorResultDetailsDiscriminantTags];

/**
 * Constant values for all the error result details discriminant tags.
 * NOTE: Only standard tags are included here; custom tags are provided by consumers at runtime.
 */
export const ErrorResultDetailsDiscriminantTags = { ...StandardErrorResultDetailsDiscriminantTags, ...CustomErrorResultDetailsDiscriminantTags };

/**
 * A type for all the error result details discriminant tags (standard + custom).
 */
export type ErrorResultDetailsDiscriminantTag = StandardErrorResultDetailsDiscriminantTag | CustomErrorResultDetailsDiscriminantTag;


/**
 * Ensure there are no duplicate discriminant tags between standard and custom.
 */
type DuplicateTagValues = Extract<CustomErrorResultDetailsDiscriminantTag, StandardErrorResultDetailsDiscriminantTag>;
// NOTE: If there are non-unique discriminant tags, the following line will error and show the duplicate literals.
type _NoDuplicateTagsAllowed = AssertNever<DuplicateTagValues>;

/**
 * A code that represents the error.
 */
export type ErrorCode = string | number;

/**
 * Options for creating an `error result details`.
 */
export type ErrorResultDetailsConstructorOptions = StandardLogPropertiesCore & {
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
export type DefaultErrorResultFactoryOptions = StandardLogPropertiesCore & ErrorResultFactoryLoggingOptions;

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


// /**
//  * Match handlers for all the error details classes.
//  */
// export interface StandardErrorDetailsMatchHandlers<TErrorDetails extends AbstractErrorResultDetails, TErrorReturn> {
//   apiError?: (error: Extract<TErrorDetails, ApiErrorResultDetails>) => TErrorReturn;
// //   assertionFailedError?: (error: Extract<TErrorDetails, AssertionFailedErrorResultDetails>) => TErrorReturn;
// //   technicalError?: (error: Extract<TErrorDetails, TechnicalErrorResultDetails>) => TErrorReturn;
// //   userError?: (error: Extract<TErrorDetails, UserErrorResultDetails>) => TErrorReturn;
// //   shortCircuitedError?: (error: Extract<TErrorDetails, ShortCircuitedErrorResultDetails>) => TErrorReturn;
// };

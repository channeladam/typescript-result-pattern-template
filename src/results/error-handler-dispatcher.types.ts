import type { AbstractErrorResultDetails, MaybePromise } from "ts-result-pattern";

// Error Result Details
import type { ApiErrorResultDetails } from "./error-result-details/api-error-result-details";
import type { AssertionFailedErrorResultDetails } from "./error-result-details/assertion-failed-error-result-details";
import type { ShortCircuitedErrorResultDetails } from "./error-result-details/short-circuited-error-result-details";
import type { TechnicalErrorResultDetails } from "./error-result-details/technical-error-result-details";
import type { UserErrorResultDetails } from "./error-result-details/user-error-result-details";

/**
 * A type for error result details handlers that are used in a Match.
 */
export type MatchErrorResultDetailsHandlers<TErrorDetails extends AbstractErrorResultDetails, TErrorReturn> = {
  apiError?: (errorDetails: Extract<TErrorDetails, ApiErrorResultDetails>) => MaybePromise<TErrorReturn>;
  assertionFailedError?: (errorDetails: Extract<TErrorDetails, AssertionFailedErrorResultDetails>) => MaybePromise<TErrorReturn>;
  technicalError?: (errorDetails: Extract<TErrorDetails, TechnicalErrorResultDetails>) => MaybePromise<TErrorReturn>;
  userError?: (errorDetails: Extract<TErrorDetails, UserErrorResultDetails>) => MaybePromise<TErrorReturn>;
  shortCircuitedError?: (errorDetails: Extract<TErrorDetails, ShortCircuitedErrorResultDetails>) => MaybePromise<TErrorReturn>;
};

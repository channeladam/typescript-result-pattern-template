// Types
import { type AbstractErrorResultDetails, ERROR_RESULT_DETAILS_NOT_ROUTED, type MaybePromise } from "ts-result-pattern";
import { ErrorResultDetailsDiscriminantTags, type ErrorResultDetailsDiscriminantTag } from "./test-error-result-details.types";
import type { TestMatchErrorResultDetailsHandlers } from "./test-error-handler-dispatcher.types";

// Error Result Details
import type { ApiErrorResultDetails } from "./test-error-result-details/api-error-result-details";
import type { AssertionFailedErrorResultDetails } from "./test-error-result-details/assertion-failed-error-result-details";
import type { ShortCircuitedErrorResultDetails } from "./test-error-result-details/short-circuited-error-result-details";
import type { TechnicalErrorResultDetails } from "./test-error-result-details/technical-error-result-details";
import type { UserErrorResultDetails } from "./test-error-result-details/user-error-result-details";

/**
 * Dispatches a custom error handler for the given discriminant tag, if registered.
 * @returns the result of the custom error handler if a handler is registered, or `ERROR_RESULT_DETAILS_NOT_ROUTED` if no handler is registered.
 */
export function dispatchErrorDetailsToErrorHandler<TErrorDetails extends AbstractErrorResultDetails, TErrorReturn>(
  errorDetails: TErrorDetails,
  handlers: TestMatchErrorResultDetailsHandlers<TErrorReturn>
): MaybePromise<TErrorReturn> | typeof ERROR_RESULT_DETAILS_NOT_ROUTED {

  /**
   * A map of error result details discriminant tags to their corresponding handlers.
   */
  const discriminantToHandlerInfo: {
    [K in ErrorResultDetailsDiscriminantTag]: (errorDetails: AbstractErrorResultDetails, handlers: TestMatchErrorResultDetailsHandlers<TErrorReturn>) => unknown;
  } = {
    [ErrorResultDetailsDiscriminantTags.ApiError]: (errorDetails, handlers) => handlers.apiError?.(errorDetails as ApiErrorResultDetails),
    [ErrorResultDetailsDiscriminantTags.AssertionFailedError]: (errorDetails, handlers) => handlers.assertionFailedError?.(errorDetails as AssertionFailedErrorResultDetails),
    [ErrorResultDetailsDiscriminantTags.TechnicalError]: (errorDetails, handlers) => handlers.technicalError?.(errorDetails as TechnicalErrorResultDetails),
    [ErrorResultDetailsDiscriminantTags.UserError]:(errorDetails, handlers) => handlers.userError?.(errorDetails as UserErrorResultDetails),
    [ErrorResultDetailsDiscriminantTags.ShortCircuitedError]: (errorDetails, handlers) => handlers.shortCircuitedError?.(errorDetails as ShortCircuitedErrorResultDetails),
  } as const;

  const fn = discriminantToHandlerInfo[errorDetails.discriminantTag as ErrorResultDetailsDiscriminantTag];
  const result = fn(errorDetails, handlers);
  return (result as MaybePromise<TErrorReturn> | undefined) ?? ERROR_RESULT_DETAILS_NOT_ROUTED;
}

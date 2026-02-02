import { AbstractErrorResult, type AbstractErrorResultDetails, ERROR_RESULT_DETAILS_NOT_ROUTED, type ErrorMessageOrObject, type LogPropertiesDictionary, type MatchHandlers, type MaybePromise } from 'ts-result-pattern';

import { TestResultFactory } from './test-result-factory';
import { dispatchErrorDetailsToErrorHandler } from './test-error-handler-dispatcher';
import type { MatchErrorResultDetailsHandlers } from './test-error-handler-dispatcher.types';

/**
 * 
 */
export class TestErrorResult<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never>
    extends AbstractErrorResult<TErrorDetails, TOkValue> {

  /**
   * Dispatches a custom error handler for the given discriminant tag, if registered.
   * @returns the result of the custom error handler if a handler is registered, or `ERROR_RESULT_DETAILS_NOT_ROUTED` if no handler is registered.
   */
  protected override dispatchCustomErrorHandler<TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, MaybePromise<unknown>, MaybePromise<TErrorReturn>>
  ): MaybePromise<TErrorReturn> | typeof ERROR_RESULT_DETAILS_NOT_ROUTED {
    return dispatchErrorDetailsToErrorHandler(this.errorDetails, handlers as MatchErrorResultDetailsHandlers<TErrorDetails, TErrorReturn>);
  }

  /**
   * Creates an error result to be returned from `tapErrorCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createTapErrorCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "TAP_ERROR_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }

  /**
   * Creates an error result to be returned from `mapErrorCatchDefault` if the onError callback throws an error.
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param error The error that was thrown by the onError callback.
   */
  protected override createMapErrorCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "MAP_ERROR_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }

  /**
   * Creates an error result to be returned from `orElseCatchDefault` if the onError callback throws an error.
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param error The error that was thrown by the onError callback.
   */
  protected override createOrElseCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "OR_ELSE_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }
}

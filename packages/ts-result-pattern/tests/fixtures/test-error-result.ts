import { AbstractErrorResult, type AbstractErrorResultDetails, ERROR_RESULT_DETAILS_NOT_ROUTED, type ErrorMessageOrObject, type LogPropertiesObject, type ErrorMatchHandler, type MaybePromise } from 'ts-result-pattern';
import type { TestMatchErrorResultDetailsHandlers } from './test-error-handler-dispatcher.types';

import { dispatchErrorDetailsToErrorHandler } from './test-error-handler-dispatcher';
import { Result } from './test-result.types';
import { withErrorResultDetailsTypeNarrowing } from './test-error-result-details.mixins';

/**
 * Base class for TestErrorResult that extends AbstractErrorResult.
 * This allows us to use the type narrowing mixin while maintaining the proper inheritance chain.
 */
abstract class BaseTestErrorResult<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never>
  extends AbstractErrorResult<TErrorDetails, TOkValue> {}

/**
 * An ErrorResult implementation for testing.
 * Uses a type narrowing mixin to provide type-safe access to error details.
 */
export class TestErrorResult<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never>
    extends withErrorResultDetailsTypeNarrowing(BaseTestErrorResult)<TErrorDetails, TOkValue> {

  /**
   * Dispatches a custom error handler for the given discriminant tag, if registered.
   * @returns the result of the custom error handler if a handler is registered, or `ERROR_RESULT_DETAILS_NOT_ROUTED` if no handler is registered.
   */
  protected override dispatchCustomErrorHandler<TErrorReturn>(
    handlers: ErrorMatchHandler<TErrorDetails, TErrorReturn>,
  ): MaybePromise<TErrorReturn> | typeof ERROR_RESULT_DETAILS_NOT_ROUTED {
    return dispatchErrorDetailsToErrorHandler(
      this.errorDetails, 
      handlers as unknown as TestMatchErrorResultDetailsHandlers<TErrorReturn>
    ) as MaybePromise<TErrorReturn> | typeof ERROR_RESULT_DETAILS_NOT_ROUTED;
  }

  /**
   * Creates an error result to be returned from `tapErrorCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createTapErrorCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_TAP_ERROR_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `mapErrorCatchDefault` if the onError callback throws an error.
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param error The error that was thrown by the onError callback.
   */
  protected override createMapErrorCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_MAP_ERROR_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `orElseCatchDefault` if the onError callback throws an error.
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param error The error that was thrown by the onError callback.
   */
  protected override createOrElseCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_OR_ELSE_ERROR", (error as Error).message ?? 'Bummer');
  }
}

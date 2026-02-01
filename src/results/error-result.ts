// Types
import {
  AbstractErrorResult,
  AbstractResultLikePromise,
  type AbstractErrorResultDetails,
  type MaybePromise,
  type Result,
  type ResultLike,
} from 'ts-result-pattern';
import type { StandardLogProperties } from '../logging/logging.types';

// Utilities
import { CustomResultFactory } from './custom-result-factory';
import { ObjectUtils } from '../primitives/object.utilities';
import { dispatchErrorDetailsToErrorHandler } from './error-handler-dispatcher';
import { ERROR_RESULT_DETAILS_NOT_ROUTED, type CustomMatchCatchDefaultHandlers, type CustomMatchHandlers } from './error-result-details.types';

/**
 * A Result Pattern result that represents an error.
 * @typeParam TErrorDetails The type of the error details.
 * @typeParam TOkValue Phantom type for ok value (used for union type compatibility).
 */
export class ErrorResult<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never> extends AbstractErrorResult<TErrorDetails, TOkValue> {

  /**
   * Dispatches a custom error handler for the given discriminant tag, if registered.
   * @returns the result of the custom error handler if a handler is registered, or `AbstractErrorResult._NOT_ROUTED` if no handler is registered.
   */
  protected override _dispatchCustomErrorHandler<TErrorReturn>(
    handlers: CustomMatchHandlers<TOkValue, TErrorDetails, MaybePromise<unknown>, MaybePromise<TErrorReturn>>,
  ): MaybePromise<TErrorReturn> | typeof AbstractErrorResult._NOT_ROUTED {
    const routed = dispatchErrorDetailsToErrorHandler(this.errorDetails, handlers);
    if (routed === ERROR_RESULT_DETAILS_NOT_ROUTED) {
      return AbstractErrorResult._NOT_ROUTED;
    }
    return routed;
  }

  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param logProperties The log properties to use for logging if the onOk callback throws an error. 
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * @param onError The callback to call if the result is an error result.
   */
  override foldCatchDefault<TErrorReturn>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => never,
    onError: (error: TErrorDetails) => TErrorReturn
  ): void | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    _onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => Promise<TErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    _onOk: (value: TOkValue) => Promise<TNextOkValue>,
    _onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails>> | TErrorReturn;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    _onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn
  ): TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    _onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    void _logProperties;
    void _onOk;
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return Promise.resolve(out);
    }
    return out;
  }

  /**
   * A named-parameter alternative to `foldCatchDefault`.
   * @param logProperties The log properties to use for logging if the handlers.ok callback throws an error.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  override matchCatchDefault<TErrorReturn>(
    _logProperties: StandardLogProperties,
    handlers: CustomMatchCatchDefaultHandlers<TOkValue, TErrorDetails, never, TErrorReturn>,
  ): void | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    handlers: CustomMatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, Promise<TErrorReturn>>,
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    handlers: CustomMatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TErrorReturn>,
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails>> | TErrorReturn;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    handlers: CustomMatchCatchDefaultHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>,
  ): TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogProperties,
    handlers: CustomMatchCatchDefaultHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, MaybePromise<TErrorReturn>>,
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    void _logProperties;
    const routed = dispatchErrorDetailsToErrorHandler(this.errorDetails, handlers);
    if (routed !== ERROR_RESULT_DETAILS_NOT_ROUTED) {
      if (ObjectUtils.isPromiseLike(routed)) {
        return Promise.resolve(routed);
      }
      return routed;
    }

    const out = handlers.error(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return Promise.resolve(out);
    }
    return out;
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   *
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining), or a TechnicalErrorResult if the onOk callback throws an error.
   */
  override tapCatchDefault(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<unknown>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  override tapCatchDefault(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => unknown
  ): this;

  override tapCatchDefault(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    
    
    TODO: and the others below - copy from AbstractErrorResult before it was refactored
    
    
    return this.tapNoCatch(onOk);
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   * If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   *
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param onError The callback to call if the result is an error result.
   * @returns the original result instance (for fluent chaining), or a TechnicalErrorResult if the onError callback throws an error.
   */
  override tapErrorCatchDefault(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => Promise<unknown>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  override tapErrorCatchDefault(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => unknown
  ): this;

  override tapErrorCatchDefault(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    return (this as any).tapErrorCatch(
      onError as (errorDetails: TErrorDetails) => MaybePromise<unknown>,
      (err: unknown) => CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err)
    ) as ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails>;
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  override mapCatchDefault(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => never
  ): ResultLike<void, TErrorDetails | AbstractErrorResultDetails>;

  override mapCatchDefault<TNextOkValue>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<TNextOkValue>
  ): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>;

  override mapCatchDefault<TNextOkValue>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => TNextOkValue
  ): ResultLike<TNextOkValue, TErrorDetails | AbstractErrorResultDetails>;

  override mapCatchDefault<TNextOkValue>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): ResultLike<void | TNextOkValue, TErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails> {
    return (this as any).mapNoCatch(onOk) as ResultLike<void | TNextOkValue, TErrorDetails | AbstractErrorResultDetails>;
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  override mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    return (this as any).mapErrorCatch(
      onError as (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
      (err: unknown) => CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err)
    ) as ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  override andThenCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => never,
  ): ResultLike<void, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<Result<TNextOkValue, TErrorDetails | TNextErrorDetails>>,
  ): AbstractResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Result<TNextOkValue, TErrorDetails | TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    return (this as any).andThenNoCatch(onOk) as ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * This transforms an error result to a new result instance (success or error).
   * This can be used to perform compensation actions when an error result is encountered.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type - same as mapError().
   * NOTE: In an error result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   */
  override orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => Promise<Result<TNextOkValue, TNextErrorDetails>>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    return (this as any).orElseCatch(
      onError as (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
      (err: unknown) => CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err)
    ) as ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;
  }
}

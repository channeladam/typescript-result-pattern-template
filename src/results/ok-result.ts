// Types
import {
  AbstractOkResult,
  AbstractResultLikePromise,
  AbstractErrorResult,
  type AbstractErrorResultDetails,
  type MatchCatchDefaultHandlers,
  type MaybePromise,
  type ResultLike,
  type Result,
} from 'ts-result-pattern';
import type { StandardLogProperties } from '../logging/logging.types';

// Utilities
import { CustomResultFactory } from './custom-result-factory';
import { ObjectUtils } from '../primitives/object.utilities';

/**
 * A Result Pattern result that represents a successful outcome.
 * @typeParam TOkValue The type of the ok value.
 * @typeParam TErrorDetails Phantom type for error details (used for union type compatibility).
 */
export class OkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never> extends AbstractOkResult<TOkValue, TErrorDetails> {
  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param logProperties The log properties to use for logging if the onOk callback throws an error. 
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * @param onError The callback to call if the result is an error result.
   */
  override foldCatchDefault<TErrorReturn>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => never,
    onError: (error: TErrorDetails) => TErrorReturn
  ): void | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => Promise<TErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails>> | TErrorReturn;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn
  ): TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    void _onError;
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
        return Promise.resolve(out).catch((err) =>
          CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err)
        );
      }
      return out;
    } catch (err) {
      return CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * A named-parameter alternative to `foldCatchDefault`.
   * @param logProperties The log properties to use for logging if the handlers.ok callback throws an error.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  override matchCatchDefault<TErrorReturn>(
    logProperties: StandardLogProperties,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, never, TErrorReturn>,
  ): void | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, Promise<TErrorReturn>>,
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TErrorReturn>,
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails>> | TErrorReturn;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>,
  ): TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  override matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogProperties,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, MaybePromise<TErrorReturn>>,
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    return this.foldCatchDefault(logProperties, handlers.ok, handlers.error);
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
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<unknown>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  override tapCatchDefault(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => unknown
  ): this;

  override tapCatchDefault(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.from<TOkValue, TErrorDetails | AbstractErrorResultDetails>(
          Promise.resolve(out)
            .then(() => this)
            .catch((err) => CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err))
        );
      }
      return this;
    } catch (err) {
      return CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err);
    }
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
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => Promise<unknown>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  override tapErrorCatchDefault(
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => unknown
  ): this;

  override tapErrorCatchDefault(
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void _logProperties;
    void _onError;
    return this;
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  override mapCatchDefault(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => never
  ): ResultLike<void, TErrorDetails | AbstractErrorResultDetails>;

  override mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<TNextOkValue>
  ): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>;

  override mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => TNextOkValue
  ): ResultLike<TNextOkValue, TErrorDetails | AbstractErrorResultDetails>;

  override mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | AbstractErrorResultDetails> 
      | AbstractResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<void | Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>(
          Promise.resolve(out)
            .then((next) => new OkResult(next))
            .catch((err) => CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err))
        );
      }
      return new OkResult(out);
    } catch (err) {
      return CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  override mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void _logProperties;
    void _onError;
    return this;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  override andThenCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => never,
  ): ResultLike<void, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Promise<Result<TNextOkValue, TErrorDetails | TNextErrorDetails>>,
  ): AbstractResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => Result<TNextOkValue, TErrorDetails | TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: StandardLogProperties,
    onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<void | TNextOkValue, TNextErrorDetails | AbstractErrorResultDetails>(
          // We need to convert `void` to `Result.ok(undefined)` to satisfy ResultLikePromise.fromPromise type requirements
          out.then((value) => value === undefined ? new OkResult(undefined) : value)
             .catch((err) => CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err))
        );
      }
      if (out === undefined) {
        return new OkResult(undefined);
      }
      return out;
    } catch (err) {
      return CustomResultFactory.technicalError(logProperties, 'UNEXPECTED', err);
    }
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
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => Promise<Result<TNextOkValue, TNextErrorDetails>>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  override orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: StandardLogProperties,
    _onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    void _logProperties;
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void _onError;
    return this;
  }
}

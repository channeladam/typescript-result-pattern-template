// Types
import type { AbstractErrorResultDetails } from './abstract-error-result-details';
import type { MaybePromise } from '../objects/object.types';

// Results
import { AbstractResult } from './abstract-result';
import { ERROR_RESULT_DETAILS_NOT_ROUTED } from './error-result-details.types';
import type {
  ErrorResultFactory,
  ResultLike,
  ResultOperations,
  LogPropertiesObject,
  ErrorMessageOrObject,
  MatchCatchHandlers,
  MatchHandlers,
  ErrorMatchHandler,
} from './result.types';
import { ResultLikePromise } from './result-like-promise';
import { ResultDiscriminantTags } from './result.values';
import { ResultPatternConfig } from '../config/result-pattern-config';

// Utilities
import { ObjectUtils } from '../objects/object.utilities';

/**
 * Instantiates a new `ErrorResult` using the configured ErrorResult constructor.
 * @param errorDetails The error details of the error result.
 * @returns 
 */
function createErrorResult<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never>(
  errorDetails: TErrorDetails
): AbstractErrorResult<TErrorDetails, TOkValue> {
  const { errorResultCtor } = ResultPatternConfig.getResultConstructors();
  return new errorResultCtor(errorDetails) as unknown as AbstractErrorResult<TErrorDetails, TOkValue>;
}

/**
 * Base class for a Result Pattern result that represents an error.
 * @typeParam TErrorDetails The type of the error details.
 * @typeParam TOkValue Phantom type for ok value (used for union type compatibility).
 */
export abstract class AbstractErrorResult<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never> extends AbstractResult
    implements ResultOperations<TOkValue, TErrorDetails> {
  override readonly discriminantTag = ResultDiscriminantTags.ErrorResult;
  override readonly name = AbstractErrorResult.name;
  override readonly isError = true as const;    // NOTE: this also is a discriminant tag.
  override readonly isOk = false as const; // NOTE: this also is a discriminant tag.
  readonly errorDetails: TErrorDetails;

  /**
   * Instantiates a new `ErrorResult`.
   * @param errorDetails 
   */
  constructor(errorDetails: TErrorDetails) {
    super();
    this.errorDetails = errorDetails;
  }

  /**
   * Dispatches a custom error handler for the given discriminant tag, if registered.
   * @returns the result of the custom error handler if a handler is registered, or `AbstractErrorResult.ERROR_RESULT_DETAILS_NOT_ROUTED` if no handler is registered.
   */
  protected abstract dispatchCustomErrorHandler<TErrorReturn>(
    handlers: ErrorMatchHandler<TErrorDetails, TErrorReturn>,
  ): MaybePromise<TErrorReturn> | typeof ERROR_RESULT_DETAILS_NOT_ROUTED;

  /**
   * Creates an error result to be returned from `tapErrorCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected abstract createTapErrorCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * Creates an error result to be returned from `mapErrorCatchDefault` if the onError callback throws an error.
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param error The error that was thrown by the onError callback.
   */
  protected abstract createMapErrorCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * Creates an error result to be returned from `orElseCatchDefault` if the onError callback throws an error.
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param error The error that was thrown by the onError callback.
   */
  protected abstract createOrElseCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * @returns the result as a tuple of [value, errorDetails].
   * If the result is an ok result, the errorDetails will be undefined.
   * If the result is an error result, the value will be undefined.
   * 
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const [value, errorDetails] = okRes.toTuple(); // [42, undefined]
   * ```
   */
  toTuple(): [undefined, TErrorDetails] {
    return [undefined, this.errorDetails];
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or null if the result is an error result.
   */
  valueOrNull(): null { 
    return null;
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or undefined if the result is an error result.
   */
  valueOrUndefined(): undefined { 
    return undefined;
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or the given default value if the result is an error result.
   * @param defaultValue The default value to return if the result is an error result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.valueOrDefault(0); // 42
   * ```
   */
  valueOrDefault<TDefault>(defaultValue: TDefault): TDefault {
    return defaultValue;
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or throws an error created by the given error factory if the result is an error result.
   * @param errorFactory The error factory to create an error if the result is an error result.
   * @throws {Error}
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.valueOrThrow(() => new Error('nope')); // 42
   * ```
   */
  valueOrThrow(errorFactory: (errorDetails: TErrorDetails) => Error): never {
    throw errorFactory(this.errorDetails);
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or returns the value from the given function if the result is an error result.
   * @param fn The function to call if the result is an error result. 
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.valueOrElse(() => 0); // 42
   * ```
   */
  valueOrElse<TElseReturn>(onError: (errorDetails: TErrorDetails) => TElseReturn): TElseReturn {
    return onError(this.errorDetails);
  }
  
  /**
   * @returns the unwrapped error details if the result is an error result, or null if the result is an ok result.
   */
  errorDetailsOrNull(): TErrorDetails {
    return this.errorDetails;
  }

  /**
   * @returns the unwrapped error details if the result is an error result, or undefined if the result is an ok result.
   */
  errorDetailsOrUndefined(): TErrorDetails {
    return this.errorDetails;
  }

  /**
   * @returns the unwrapped error details if the result is an error result, or the given default value if the result is an ok result.
   */
  errorDetailsOrDefault<TDefault>(_defaultValue: TDefault): TErrorDetails {
    void _defaultValue;
    return this.errorDetails;
  }

  /**
   * @returns the unwrapped error details if the result is an error result, or throws an error created by the given error factory if the result is an ok result.
   * @param errorFactory The error factory to create an error if the result is an ok result.
   * @throws {Error}
   */
  errorDetailsOrThrow(_errorFactory: () => Error): TErrorDetails {
    void _errorFactory;
    return this.errorDetails;
  }

  /**
   * @returns the unwrapped error details if the result is an error result, or the result of the given function if the result is an ok result.
   * @param onOk The function to call if the result is an ok result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.errorDetailsOrElse(() => 0); // 42
   * ```
   */
  errorDetailsOrElse<TElseReturn>(_onOk: () => TElseReturn): TErrorDetails {
    void _onOk;
    return this.errorDetails;
  }

  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is NOT caught, so it will be propagated.
   * @param onError The callback to call if the result is an error result.
   * @returns the result of the callback if the result is an ok result, or the result of the error callback if the result is an error result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const response = okRes.foldNoCatch(value => { isSuccess: true }, error => { isSuccess: false });
   * ```
   */
  /**
   * @returns a promise for the result of the callback if the result is an ok result, or the result of the error callback if the result is an error result.
   */
  foldNoCatch<TErrorReturn>(
    onOk: (value: TOkValue) => never,
    onError: (error: TErrorDetails) => TErrorReturn,
  ): void | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => Promise<TErrorReturn>,
  ): Promise<TNextOkValue | TErrorReturn>;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn,
  ): Promise<TNextOkValue> | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn,
  ): TNextOkValue | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): MaybePromise<void | TNextOkValue | TErrorReturn>;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    _onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    void _onOk;
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return Promise.resolve(out);
    }
    return out;
  }

  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param logProperties The log properties to use for logging if the onOk callback throws an error. 
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * @param onError The callback to call if the result is an error result.
   */
  foldCatchDefault<TErrorReturn>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => never,
    onError: (error: TErrorDetails) => TErrorReturn
  ): void | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => Promise<TErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails>> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn
  ): TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>
  
  foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: LogPropertiesObject,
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
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, and the value returned from the onOkErrorResultFactory is returned.
   * @param onOkErrorResultFactory The error result factory to create an error result if the onOk callback throws an error.
   * @param onError The callback to call if the result is an error result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const response = okRes.foldCatch(value => { isSuccess: true }, error => .......), error => { isSuccess: false });
   * ```
   */
  foldCatch<TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => never,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): void | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => Promise<TOnErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails>> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => MaybePromise<TOnErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn>;
  
  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    _onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => MaybePromise<TOnErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    // NOTE: this isError is always true - so we don't need to handle ok results.
    void _onOk;
    void _onOkErrorResultFactory;
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return Promise.resolve(out);
    }
    return out;
  }

  /**
   * A named-parameter alternative to `foldNoCatch`.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is NOT caught, so it will be propagated.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   * @returns the result of the ok handler if the result is an ok result, or the result of the error handler if the result is an error result.
   */
  matchNoCatch<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    handlers: TMatchHandlers
  ): void | TErrorReturn;

  matchNoCatch<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    handlers: TMatchHandlers
  ): Promise<TNextOkValue | TErrorReturn>;

  matchNoCatch<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    handlers: TMatchHandlers
  ): Promise<TNextOkValue> | TErrorReturn;

  matchNoCatch<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    handlers: TMatchHandlers
  ): TNextOkValue | TErrorReturn;

  matchNoCatch<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    handlers: TMatchHandlers
  ): MaybePromise<void | TNextOkValue | TErrorReturn>;

  matchNoCatch<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    handlers: TMatchHandlers
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    // NOTE: this isError is always true - so we don't need to handle ok results.
    const routed = this.dispatchCustomErrorHandler<TErrorReturn>(handlers);
    if (routed !== ERROR_RESULT_DETAILS_NOT_ROUTED) {
      if (ObjectUtils.isPromiseLike(routed)) {
        // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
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
   * A named-parameter alternative to `foldCatchDefault`.
   * @param logProperties The log properties to use for logging if the handlers.ok callback throws an error.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  matchCatchDefault<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    logProperties: LogPropertiesObject,
    handlers: TMatchHandlers,
  ): void | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    logProperties: LogPropertiesObject,
    handlers: TMatchHandlers,
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  matchCatchDefault<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    logProperties: LogPropertiesObject,
    handlers: TMatchHandlers,
  ): Promise<TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails>> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    logProperties: LogPropertiesObject,
    handlers: TMatchHandlers,
  ): TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    logProperties: LogPropertiesObject,
    handlers: TMatchHandlers,
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  matchCatchDefault<TNextOkValue, TErrorReturn, TMatchHandlers extends MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn> = MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>>(
    _logProperties: LogPropertiesObject,
    handlers: TMatchHandlers,
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    // NOTE: we can reuse matchNoCatch here because this isError is always true and we don't need to handle ok results.
    void _logProperties;
    return this.matchNoCatch(handlers);
  }

  /**
   * A named-parameter alternative to `foldCatch`.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught and the value returned from handlers.okErrorResultFactory is returned.
   * @param handlers.okErrorResultFactory The error result factory to create an error result if the handlers.ok callback throws an error.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  matchCatch<
    TNextOkValue,
    TNextErrorDetails extends AbstractErrorResultDetails,
    TOnErrorReturn,
    TMatchCatchHandlers extends MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn> = MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  >(
    handlers: TMatchCatchHandlers
  ): void | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn,
    TMatchCatchHandlers extends MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn> = MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  >(
    handlers: TMatchCatchHandlers
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn,
    TMatchCatchHandlers extends MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn> = MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  >(
    handlers: TMatchCatchHandlers
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails>> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn,
    TMatchCatchHandlers extends MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn> = MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  >(
    handlers: TMatchCatchHandlers
  ): TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn,
    TMatchCatchHandlers extends MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn> = MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  >(
    handlers: TMatchCatchHandlers
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn,
    TMatchCatchHandlers extends MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn> = MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  >(
    handlers: TMatchCatchHandlers
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    const routed = this.dispatchCustomErrorHandler<MaybePromise<TOnErrorReturn>>(handlers);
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
   * If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapNoCatch(onOk: (value: TOkValue) => unknown): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails>;  

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    // NOTE: For error results, tap methods are no-ops.
    if (ObjectUtils.isAsyncFunction(onOk)) {
      return ResultLikePromise.fromResult(this as unknown as ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails>);
    }
    void onOk;
    return this;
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
  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => unknown
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapCatchDefault(
    _logProperties: LogPropertiesObject,
    _onOk: (value: TOkValue) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    // NOTE: For error results, tap methods are no-ops.
    void _logProperties;
    void _onOk;
    return this;
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is caught and a custom error result is returned.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @param errorResultFactory The factory to create an error result if the onOk callback throws an error.
   * @returns the original result instance (for fluent chaining), or a custom error result if the onOk callback throws an error.
   */
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    // NOTE: For error results, tap methods are no-ops.
    if (ObjectUtils.isAsyncFunction(onOk)) {
      return ResultLikePromise.fromResult<TOkValue, TErrorDetails>(this as unknown as ResultLike<TOkValue, TErrorDetails>);
    }
    void onOk;
    void errorResultFactory;
    return this;
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   * If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   *
   * @param onError The callback to call if the result is an error result.
   * @returns the original result instance (for fluent chaining).
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): this | ResultLike<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails> {
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return ResultLikePromise.fromPromise<TOkValue, TErrorDetails>(Promise.resolve(out).then(() => this));
    }
    return this;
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
  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => unknown
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    return this.tapErrorCatch(
      onError,
      (err: unknown) => this.createTapErrorCatchDefaultErrorResult(logProperties, err)
    );
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   * If an error is thrown in the given function, it is caught and a custom error result is returned.
   *
   * @param onError The callback to call if the result is an error result.
   * @param errorResultFactory The factory to create an error result if the onError callback throws an error.
   * @returns the original result instance (for fluent chaining), or a custom error result if the onError callback throws an error.
   */
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails>(
          Promise.resolve(out)
            .then(() => this as unknown as ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>)
            .catch(
              (err) => errorResultFactory(err)
            )
        );
      }
      return this;
    } catch (err) {
      return errorResultFactory(err);
    }
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapNoCatch(onOk: (value: TOkValue) => never): ResultLike<void, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => Promise<TNextOkValue>): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => TNextOkValue): ResultLike<TNextOkValue, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => MaybePromise<TNextOkValue>):
      | ResultLike<void | TNextOkValue, TErrorDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails>;

  mapNoCatch<TNextOkValue>(_onOk: (value: TOkValue) => MaybePromise<TNextOkValue>):
      | ResultLike<void | TNextOkValue, TErrorDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails> {
    // NOTE: For error results, map methods are no-ops.
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return ResultLikePromise.fromResult<Awaited<TNextOkValue>, TErrorDetails>(this as unknown as AbstractErrorResult<TErrorDetails, Awaited<TNextOkValue>>);
    }
    void _onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>;
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => never
  ): ResultLike<void, TErrorDetails | AbstractErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<TNextOkValue>
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => TNextOkValue
  ): ResultLike<TNextOkValue, TErrorDetails | AbstractErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): 
      | ResultLike<void | TNextOkValue, TErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    _logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails> {
    // NOTE: For error results, map methods are no-ops.
    void _logProperties;
    if (ObjectUtils.isAsyncFunction(onOk)) {
      return ResultLikePromise.fromResult(
        this as unknown as AbstractErrorResult<TErrorDetails | AbstractErrorResultDetails, Awaited<TNextOkValue>>
      );
    }
    void onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails | AbstractErrorResultDetails, TNextOkValue>;
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught and the value from the given error result factory is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.mapCatch(value => value + 1, error => ......); // 43
   * ```
   */
  mapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => never,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLike<void, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLikePromise<Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => TNextOkValue,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TNextErrorDetails | TErrorDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    _onOk: (value: TOkValue) => MaybePromise<void | TNextOkValue>,
    _errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TNextErrorDetails | TErrorDetails>
      | ResultLikePromise<void | TNextOkValue, TNextErrorDetails | TErrorDetails> {
    // NOTE: For error results, map methods are no-ops.
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return ResultLikePromise.fromResult<Awaited<TNextOkValue>, TErrorDetails>(this as unknown as AbstractErrorResult<TErrorDetails, Awaited<TNextOkValue>>);
    }
    void _onOk;
    void _errorResultFactory;
    return this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>;
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): 
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): 
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return ResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails>(Promise.resolve(out).then((next) => createErrorResult(next)));
    }
    return createErrorResult(out);
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   */
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ):
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ):
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return ResultLikePromise.fromPromise(Promise.resolve(out).then((next) => this.createMapErrorCatchDefaultErrorResult(logProperties, next)));
    }
    return this.createMapErrorCatchDefaultErrorResult(logProperties, out);
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught and the value from the given error result factory is returned.
   */
  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
    | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
    | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>(
          Promise.resolve(out)
            .then((next) => createErrorResult<TNextErrorDetails, TOkValue>(next))
            .catch((err) => errorResultFactory(err))
        );
      }
      return createErrorResult<TNextErrorDetails, TOkValue>(out);
    } catch (err) {
      return errorResultFactory(err);
    }
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => never
  ): ResultLike<void, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<ResultLike<TNextOkValue, TNextErrorDetails>>
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => ResultLike<TNextOkValue, TNextErrorDetails>
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    _onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    // NOTE: For error results, andThen methods are no-ops.
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return ResultLikePromise.fromResult<TNextOkValue, TErrorDetails>(this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>);
    }
    void _onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => never,
  ): ResultLike<void, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>>,
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    _logProperties: LogPropertiesObject,
    _onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    // NOTE: For error results, andThen methods are no-ops.
    void _logProperties;
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return ResultLikePromise.fromResult(this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>);
    }
    void _onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>;

  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught and the value from the given error result factory is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatch<TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => never,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<void, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<ResultLike<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => ResultLike<TNextOkValue, TNextOkErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    _onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextOkErrorDetails>>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails> {
    // NOTE: For error results, andThen methods are no-ops.
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return ResultLikePromise.fromResult<TNextOkValue, TErrorDetails>(this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>);
    }
    void _onOk;
    void _errorResultFactory;
    return this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * This transforms an error result to a new result instance (success or error).
   * This can be used to perform compensation actions when an error result is encountered.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type - same as mapError().
   * NOTE: In an error result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught and the value from the given error result factory is returned.
   */
  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => ResultLike<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return ResultLikePromise.fromPromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>(Promise.resolve(out));
    }
    return out;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * This transforms an error result to a new result instance (success or error).
   * This can be used to perform compensation actions when an error result is encountered.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type - same as mapError().
   * NOTE: In an error result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   */
  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => ResultLike<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<TNextOkValue, AbstractErrorResultDetails>(
          Promise.resolve(out).catch((err) => this.createOrElseCatchDefaultErrorResult(logProperties, err))
        );
      }
      return out;
    } catch (err) {
      return this.createOrElseCatchDefaultErrorResult(logProperties, err);
    }
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * This transforms an error result to a new result instance (success or error).
   * This can be used to perform compensation actions when an error result is encountered.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type - same as mapError().
   * NOTE: In an error result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught and the value from the given error result factory is returned.
   */
  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<ResultLike<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => ResultLike<TNextOkValue, TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails>(
          Promise.resolve(out).catch((err) => errorResultFactory(err))
        );
      }
      return out;
    } catch (err) {
      return errorResultFactory(err);
    }
  }
}

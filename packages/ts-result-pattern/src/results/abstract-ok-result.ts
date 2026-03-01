// Types
import type { MaybePromise } from '../objects/object.types';

// Utilities
import { ObjectUtils } from '../objects/object.utilities';

// Results
import { AbstractResult } from './abstract-result';
import type { AbstractErrorResult } from './abstract-error-result';
import type { AbstractErrorResultDetails } from './abstract-error-result-details';
import type { ErrorResultFactory, ResultLike, ResultOperations, LogPropertiesObject, ErrorMessageOrObject, MatchCatchHandlers, MatchHandlers } from './result.types';
import { ResultDiscriminantTags } from './result.values';
import { ResultLikePromise } from './result-like-promise';
import { ResultPatternConfig } from '../config/result-pattern-config';

/**
 * Instantiates a new `OkResult` using the configured OkResult constructor.
 * @param value The value of the ok result.
 * @returns 
 */
function createOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never>(
  value: TOkValue
): AbstractOkResult<TOkValue, TErrorDetails> {
  const { okResultCtor } = ResultPatternConfig.getResultConstructors();
  return new okResultCtor(value) as AbstractOkResult<TOkValue, TErrorDetails>;
}

/**
 * Base class for a Result Pattern result that represents a successful outcome.
 * @typeParam TOkValue The type of the ok value.
 * @typeParam TErrorDetails Phantom type for error details (used for union type compatibility).
 */
export abstract class AbstractOkResult<
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails = never,
> extends AbstractResult implements ResultOperations<TOkValue, TErrorDetails> {
  private _value: TOkValue;

  override readonly discriminantTag = ResultDiscriminantTags.OkResult;
  override readonly name = AbstractOkResult.name;
  override readonly isError = false as const;  // NOTE: this also is a discriminant tag.
  override readonly isOk = true as const; // NOTE: this also is a discriminant tag.
  override readonly errorDetails = undefined;

  /**
   * The value of the ok result.
   */
  get value(): TOkValue {
    return this._value;
  }

  /**
   * Instantiates a new `OkResult`.
   * @param okValue The value of the ok result.
   */
  constructor(okValue: TOkValue) {
    super();
    this._value = okValue;
  }

  /**
   * Creates an error result to be returned from `foldCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected abstract createFoldCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * Creates an error result to be returned from `matchCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected abstract createMatchCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * Creates an error result to be returned from `tapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected abstract createTapCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * Creates an error result to be returned from `mapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected abstract createMapCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * Creates an error result to be returned from `andThenCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected abstract createAndThenCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails>;

  /**
   * @returns the result with a void ok value type.
   */
  toVoidResult(): AbstractOkResult<void> {
    return createOkResult<void>(undefined);
  }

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
  toTuple(): [TOkValue | undefined, undefined] {
    return [this.value, undefined];
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or null if the result is an error result.
   */
  valueOrNull(): TOkValue {
    return this.value;
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or undefined if the result is an error result.
   */
  valueOrUndefined(): TOkValue {
    return this.value;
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
  valueOrDefault<TDefault>(defaultValue: TDefault): TOkValue {
    void defaultValue;
    return this.value;
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or throws an error created by the given error factory if the result is an error result.
   * @param _errorFactory The error factory to create an error if the result is an error result.
   * @throws {Error}
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.valueOrThrow(() => new Error('nope')); // 42
   * ```
   */
  valueOrThrow(_errorFactory: (errorDetails: never) => Error): TOkValue {
    void _errorFactory;
    return this.value;
  }

  /**
   * @returns the unwrapped value if the result is an ok result, or returns the value from the given function if the result is an error result.
   * @param _onError The function to call if the result is an error result. 
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.valueOrElse(() => 0); // 42
   * ```
   */
  valueOrElse<TElseReturn>(_onError: (errorDetails: never) => TElseReturn): TOkValue {
    void _onError;
    return this.value;
  }
  
  /**
   * @returns the unwrapped error details if the result is an error result, or null if the result is an ok result.
   */
  errorDetailsOrNull(): null {
    return null;
  }

  /**
   * @returns the unwrapped error details if the result is an error result, or undefined if the result is an ok result.
   */
  errorDetailsOrUndefined(): undefined {
    return undefined;
  }

  /**
   * @returns the unwrapped error details if the result is an error result, or the given default value if the result is an ok result.
   */
  errorDetailsOrDefault<TDefault>(defaultValue: TDefault): TDefault {
    return defaultValue;
  }

  /**
   * @returns the unwrapped error details if the result is an error result, or throws an error created by the given error factory if the result is an ok result.
   * @param errorFactory The error factory to create an error if the result is an ok result.
   * @throws {Error}
   */
  errorDetailsOrThrow(errorFactory: () => Error): never {
    throw errorFactory();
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
  errorDetailsOrElse<TElseReturn>(onOk: () => TElseReturn): TElseReturn {
    return onOk();
  }

  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is NOT caught, so it will be propagated.
   * @param _onError The callback to call if the result is an error result.
   * @returns the result of the callback if the result is an ok result, or the result of the error callback if the result is an error result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const response = okRes.foldNoCatch(value => { isSuccess: true }, error => { isSuccess: false });
   * ```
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
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    void _onError;
    const out = onOk(this.value);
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
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    void _onError;
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
        return Promise.resolve(out).catch((err: ErrorMessageOrObject) => this.createFoldCatchDefaultErrorResult(logProperties, err));
      }
      return out;
    } catch (err: ErrorMessageOrObject) {
      return this.createFoldCatchDefaultErrorResult(logProperties, err)
    }
  }
  
  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, and the value returned from the onOkErrorResultFactory is returned.
   * @param onOkErrorResultFactory The error result factory to create an error result if the onOk callback throws an error.
   * @param _onError The callback to call if the result is an error result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const response = okRes.foldCatch(value => { isSuccess: true }, error => ......, error => { isSuccess: false });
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
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    _onError: (error: TErrorDetails) => MaybePromise<TOnErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    void _onError;
    try {
      const out = onOk(this.value);

      if (ObjectUtils.isPromiseLike(out)) {
        // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
        return Promise.resolve(out).catch((err) => onOkErrorResultFactory(err));
      }

      return out;
    } catch (err) {
      return onOkErrorResultFactory(err);
    }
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
    // NOTE: we can reuse foldCatch here because this isOk is always true and we don't need to handle error results.    
    return this.foldNoCatch(handlers.ok, handlers.error);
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
    logProperties: LogPropertiesObject,
    handlers: TMatchHandlers,
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    try {
      const out = handlers.ok(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
        return Promise.resolve(out).catch((err: ErrorMessageOrObject) => this.createMatchCatchDefaultErrorResult(logProperties, err));
      }
      return out;
    } catch (err: ErrorMessageOrObject) {
      return this.createMatchCatchDefaultErrorResult(logProperties, err)
    }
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
    // NOTE: we can reuse foldCatch here because this isOk is always true and we don't need to handle error results.
    return this.foldCatch(handlers.ok, handlers.okErrorResultFactory, handlers.error);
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
    const out = onOk(this.value);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return ResultLikePromise.fromPromise(Promise.resolve(out).then(() => this));
    }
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
  ): this;

  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.from<TOkValue, TErrorDetails | AbstractErrorResultDetails>(
          Promise.resolve(out)
            .then(() => this)
            .catch((err: Error) => this.createTapCatchDefaultErrorResult(logProperties, err))
        );
      }
      return this;
    } catch (err) {
      return this.createTapCatchDefaultErrorResult(logProperties, err);
    }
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
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails>(
          Promise.resolve(out)
            .then(() => this as AbstractOkResult<TOkValue, TErrorDetails>)
            .catch((err) => errorResultFactory(err) as AbstractErrorResult<TErrorDetails | TNextErrorDetails, TOkValue>)
        );
      }
      return this;
    } catch (err) {
      return errorResultFactory(err);
    }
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

  tapErrorNoCatch(_onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return ResultLikePromise.fromResult<TOkValue, TErrorDetails>(this);
    }
    void _onError;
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
    _logProperties: LogPropertiesObject,
    _onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    // NOTE: In an OkResult, this is a no-op.
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult(this);
    }
    void _logProperties;
    void _onError;
    return this;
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
    _onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    _errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    // NOTE: In an OkResult, this is a no-op.
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult<TOkValue, TErrorDetails>(this);
    }
    void _onError;
    void _errorResultFactory;
    return this;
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

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => MaybePromise<TNextOkValue>):
      | ResultLike<void | TNextOkValue, TErrorDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails> {
    const out = onOk(this.value);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return ResultLikePromise.fromPromise<Awaited<TNextOkValue>, TErrorDetails>(Promise.resolve(out).then((next) => createOkResult(next)));
    }
    return createOkResult(out);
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
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): 
      | ResultLike<void | TNextOkValue, TErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise(
          Promise.resolve(out)
            .then((next) => createOkResult(next))
            .catch((err) => this.createMapCatchDefaultErrorResult(logProperties, err))
        );
      }
      return createOkResult(out);
    } catch (err) {
      return this.createMapCatchDefaultErrorResult(logProperties, err);
    }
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
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TNextErrorDetails | TErrorDetails>
      | ResultLikePromise<void | Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<Awaited<TNextOkValue>, TErrorDetails | TNextErrorDetails>(
          Promise.resolve(out)
            .then((next) => createOkResult<Awaited<TNextOkValue>, TNextErrorDetails>(next))
            .catch((err) => errorResultFactory(err))
        );
      }

      return createOkResult<TNextOkValue, TNextErrorDetails>(out);
    } catch (err) {
      return errorResultFactory(err);
    }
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
    _onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): 
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult<TOkValue, TErrorDetails>(this);
    }
    void _onError;
    return this;
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ):
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: LogPropertiesObject,
    _onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ):
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    // NOTE: In an ok result, the implementation always returns the current ok result instance to a different error type.
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult(this);
    }
    void _logProperties;
    void _onError;
    return this;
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
    _onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>(this);
    }
    void _onError;
    void _errorResultFactory;
    return this;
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
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    const out = onOk(this.value);
    if (ObjectUtils.isPromiseLike(out)) {
      return ResultLikePromise.fromPromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails>(
        // We need to convert `void` to an ok result to satisfy ResultLikePromise.fromPromise type requirements
        out.then((value) => value === undefined ? createOkResult<void | TNextOkValue, TErrorDetails | TNextErrorDetails>(undefined as (void | TNextOkValue)) : value)
      );
    }
    if (out === undefined) {
      return createOkResult<void | TNextOkValue, TErrorDetails | TNextErrorDetails>(undefined as (void | TNextOkValue));
    }
    return out;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => never,
  ): ResultLike<void, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>>,
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;
  
  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<void | TNextOkValue, TNextErrorDetails | AbstractErrorResultDetails>(
          // We need to convert `void` to `Result.ok(undefined)` to satisfy ResultLikePromise.fromPromise type requirements
          out.then((value) => value === undefined ? createOkResult(undefined) : value)
             .catch((err: ErrorMessageOrObject) => this.createAndThenCatchDefaultErrorResult(logProperties, err))
        );
      }
      if (out === undefined) {
        return createOkResult(undefined);
      }
      return out;
    } catch (err: ErrorMessageOrObject) {
      return this.createAndThenCatchDefaultErrorResult(logProperties, err);
    }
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
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return ResultLikePromise.fromPromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>(
          // We need to convert `void` to an ok result to satisfy ResultLikePromise.fromPromise type requirements
          out.then((value) => value === undefined ? createOkResult<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>(undefined as (void | TNextOkValue)) : value)
            .catch((err) => errorResultFactory(err))
        );
      }
      if (out === undefined) {
        return createOkResult<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>(undefined as (void | TNextOkValue));
      }
      return out;
    } catch (err) {
      return errorResultFactory(err);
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
    _onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult<TOkValue, TErrorDetails>(this);
    }
    void _onError;
    return this;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * This transforms an error result to a new result instance (success or error).
   * This can be used to perform compensation actions when an error result is encountered.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type - same as mapError().
   * NOTE: In an error result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   */
  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => ResultLike<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    _logProperties: LogPropertiesObject,
    _onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    void _logProperties;
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult(this);
    }
    void _onError;
    return this;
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
    _onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
      | ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return ResultLikePromise.fromResult<TOkValue, TErrorDetails>(this);
    }
    void _onError;
    void _errorResultFactory;
    return this;
  }
}

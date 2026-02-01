// Types
import type { AbstractErrorResultDetails } from './error-result-details/abstract-error-result-details';
import type { MaybePromise } from '../objects/object.types';
import type { StandardLogPropertiesCore } from '../logging/logging.types';

// Utilities
import { ObjectUtils } from '../objects/object.utilities';

// Results
import { Result, type AllErrorResultDetails, type ErrorResultFactory, type MatchCatchDefaultHandlers, type MatchCatchHandlers, type MatchHandlers, type ResultLike, type ResultOperations } from './result.types';
import { ResultDiscriminantTags } from './result.values';
import { AbstractResultLikePromise } from './abstract-result-like-promise';

// Error Result Details
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';

// Results
import type { AbstractErrorResult } from './abstract-error-result';
import { AbstractResult } from './abstract-result';

/**
 * A Result Pattern result that represents a successful outcome.
 * @typeParam TOkValue The type of the ok value.
 * @typeParam TErrorDetails Phantom type for error details (used for union type compatibility).
 */
export class AbstractOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never> extends AbstractResult
    implements ResultOperations<TOkValue, TErrorDetails> {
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
   * @returns the result with a void ok value type.
   */
  toVoidResult(): AbstractOkResult<void> {
    return Result.ok();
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
    _onError: (error: TErrorDetails) => TErrorReturn,
  ): void | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    _onError: (error: TErrorDetails) => Promise<TErrorReturn>,
  ): Promise<TNextOkValue | TErrorReturn>;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    _onError: (error: TErrorDetails) => TErrorReturn,
  ): Promise<TNextOkValue> | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    _onError: (error: TErrorDetails) => TErrorReturn,
  ): TNextOkValue | TErrorReturn;
 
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
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param _onError The callback to call if the result is an error result.
   */
  foldCatchDefault<TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => never,
    _onError: (error: TErrorDetails) => TErrorReturn
  ): void | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    _onError: (error: TErrorDetails) => Promise<TErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn>;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    _onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails>> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => TNextOkValue,
    _onError: (error: TErrorDetails) => TErrorReturn
  ): TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    void _onError;
    try {
      const out = onOk(this.value);

      if (ObjectUtils.isPromiseLike(out)) {
        // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
        return Promise.resolve(out).catch((err) =>
          Result.technicalError(logProperties, 'UNEXPECTED', err)
        );
      }

      return out;
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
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
    _onError: (error: TErrorDetails) => TOnErrorReturn
  ): void | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    _onError: (error: TErrorDetails) => Promise<TOnErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    _onError: (error: TErrorDetails) => TOnErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails>> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    _onError: (error: TErrorDetails) => TOnErrorReturn
  ): TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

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
  matchNoCatch<TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, never, TErrorReturn>
  ): void | TErrorReturn;

  matchNoCatch<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, Promise<TErrorReturn>>
  ): Promise<TNextOkValue | TErrorReturn>;

  matchNoCatch<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TErrorReturn>
  ): Promise<TNextOkValue> | TErrorReturn;

  matchNoCatch<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>
  ): TNextOkValue | TErrorReturn;

  matchNoCatch<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, MaybePromise<TErrorReturn>>
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    const out = handlers.ok(this.value);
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
   *                    If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  matchCatchDefault<TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, never, TErrorReturn>,
  ): void | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, Promise<TErrorReturn>>,
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn>;

  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TErrorReturn>,
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails>> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>,
  ): TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, MaybePromise<TErrorReturn>>,
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    return this.foldCatchDefault(logProperties, handlers.ok, handlers.error);
  }

  /**
   * A named-parameter alternative to `foldCatch`.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught and the value returned from handlers.okErrorResultFactory is returned.
   * @param handlers.okErrorResultFactory The error result factory to create an error result if the handlers.ok callback throws an error.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  matchCatch<TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, never, TNextErrorDetails, TOnErrorReturn>
  ): void | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TNextErrorDetails, Promise<TOnErrorReturn>>
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TNextErrorDetails, TOnErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails>> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  ): TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, TNextErrorDetails, MaybePromise<TOnErrorReturn>>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn> {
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
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): AbstractResultLikePromise<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => unknown): this;

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | AbstractResultLikePromise<TOkValue, TErrorDetails> {
    const out = onOk(this.value);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return AbstractResultLikePromise.fromPromise(Promise.resolve(out).then(() => this));
    }
    return this;
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   *
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining), or a TechnicalErrorResult if the onOk callback throws an error.
   */
  tapCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<unknown>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails>;

  tapCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => unknown
  ): this;

  tapCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | TechnicalErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.from<TOkValue, TErrorDetails | TechnicalErrorResultDetails>(
          Promise.resolve(out)
            .then(() => this)
            .catch((err) => Result.technicalError(logProperties, 'UNEXPECTED', err))
        );
      }
      return this;
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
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
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise(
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
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => Promise<unknown>): AbstractResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): this;

  tapErrorNoCatch(_onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | AbstractResultLikePromise<TOkValue, TErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return AbstractResultLikePromise.fromResult(this);
    }
    void _onError;
    return this;
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   * If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   *
   * @param logProperties The log properties to use for logging if the onError callback throws an error.
   * @param onError The callback to call if the result is an error result.
   * @returns the original result instance (for fluent chaining), or a TechnicalErrorResult if the onError callback throws an error.
   */
  tapErrorCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => Promise<unknown>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails>;

  tapErrorCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => unknown
  ): this;

  tapErrorCatchDefault(
    _logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | TechnicalErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails> {
    if (ObjectUtils.isAsyncFunction(onError)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void _logProperties;
    void onError;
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
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    _errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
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

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => Promise<TNextOkValue>): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => TNextOkValue): ResultLike<TNextOkValue, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => MaybePromise<TNextOkValue>):
      | ResultLike<void | TNextOkValue, TErrorDetails>
      | AbstractResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails> {
    const out = onOk(this.value);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return AbstractResultLikePromise.fromPromise(Promise.resolve(out).then((next) => new AbstractOkResult(next)));
    }
    return new AbstractOkResult(out);
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => never
  ): ResultLike<void, TErrorDetails | TechnicalErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<TNextOkValue>
  ): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => TNextOkValue
  ): ResultLike<TNextOkValue, TErrorDetails | TechnicalErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TechnicalErrorResultDetails>
      | AbstractResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise(
          Promise.resolve(out)
            .then((next) => new AbstractOkResult(next))
            .catch((err) => Result.technicalError(logProperties, 'UNEXPECTED', err))
        );
      }
      return new AbstractOkResult(out);
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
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
  mapCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => never,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLike<void, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): AbstractResultLikePromise<Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => TNextOkValue,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TNextErrorDetails | TErrorDetails>
      | AbstractResultLikePromise<void | Awaited<TNextOkValue>, TNextErrorDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise(
          Promise.resolve(out)
            .then((next) => new AbstractOkResult(next))
            .catch((err) => errorResultFactory(err))
        );
      }

      return new AbstractOkResult(out);
    } catch (err) {
      return errorResultFactory(err);
    }
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): 
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>
      | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void _onError;
    return this;
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   */
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> {
    if (ObjectUtils.isAsyncFunction(onError)) {
      return AbstractResultLikePromise.fromResult<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>(this);
    }
    void _logProperties;
    void onError;
    return this;
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught and the value from the given error result factory is returned.
   */
  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: TErrorDetails) => TNextErrorDetails,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>(this);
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
  andThenNoCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => never
  ): ResultLike<void, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<Result<TNextOkValue, TNextErrorDetails>>
  ): AbstractResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Result<TNextOkValue, TNextErrorDetails>
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextErrorDetails>>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    const out = onOk(this.value);
    if (ObjectUtils.isPromiseLike(out)) {
      return AbstractResultLikePromise.fromPromise(
        // We need to convert `void` to `Result.ok(undefined)` to satisfy ResultLikePromise.fromPromise type requirements
        out.then((value) => value === undefined ? Result.ok(undefined) : value)
      );
    }
    if (out === undefined) {
      return Result.ok(undefined);
    }
    return out;
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => never,
  ): ResultLike<void, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<Result<TNextOkValue, TErrorDetails | TNextErrorDetails>>,
  ): AbstractResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Result<TNextOkValue, TErrorDetails | TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>
      | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<void | TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails>(
          // We need to convert `void` to `Result.ok(undefined)` to satisfy ResultLikePromise.fromPromise type requirements
          out.then((value) => value === undefined ? Result.ok(undefined) : value)
            .catch((err) => Result.technicalError(logProperties, 'UNEXPECTED', err))
        );
      }
      if (out === undefined) {
        return Result.ok(undefined);
      }
      return out;
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught and the value from the given error result factory is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatch<TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => never,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<void, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<Result<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Result<TNextOkValue, TNextOkErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>
      | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      const out = onOk(this.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>(
          // We need to convert `void` to `Result.ok(undefined)` to satisfy ResultLikePromise.fromPromise type requirements
          out.then((value) => value === undefined ? Result.ok(undefined) : value)
            .catch((err) => errorResultFactory(err))
        );
      }
      if (out === undefined) {
        return Result.ok(undefined);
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
  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<Result<TNextOkValue, TNextErrorDetails>>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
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
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   */
  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => Promise<Result<TNextOkValue, TNextErrorDetails>>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _logProperties: StandardLogPropertiesCore,
    _onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>
      | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> {
    void _logProperties;
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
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
  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<Result<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
      | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onError)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void _onError;
    void _errorResultFactory;
    return this;
  }
}

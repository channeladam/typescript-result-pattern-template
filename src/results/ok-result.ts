// Types
import type { AbstractErrorResultDetails } from './error-result-details/abstract-error-result-details';
import type { MaybePromise } from '../objects/object.types';
import type { StandardLogPropertiesCore } from '../logging/logging.types';

// Results
import { Result, type AllErrorResultDetails, type ErrorResultFactory, type MatchCatchDefaultHandlers, type MatchCatchHandlers, type MatchHandlers, type ResultOperations } from './result.types';
import { ResultDiscriminantTags } from './result.values';
import { ResultPromise } from './result-promise';

// Error Result Details
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';

// Results
import type { ErrorResult } from './error-result';
import { AbstractResult } from './abstract-result';

/**
 * A Result Pattern result that represents a successful outcome.
 */
export class OkResult<TOkValue> extends AbstractResult
    implements ResultOperations<TOkValue, never> {
  private _value: TOkValue;

  override readonly discriminantTag = ResultDiscriminantTags.OkResult;
  override readonly name = OkResult.name;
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
  toVoidResult(): OkResult<void> {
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
  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    _onError: (error: never) => TErrorReturn,
  ): TNextOkValue | TErrorReturn {
    void _onError;
    return onOk(this.value);
  }

  /**
   * An async version of `foldNoCatch`.
   *
   * @returns a promise for the result of the callback if the result is an ok result, or the result of the error callback if the result is an error result.
   */
  async foldNoCatchAsync<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onError: (error: never) => MaybePromise<TErrorReturn>,
  ): Promise<TNextOkValue | TErrorReturn> {
    void _onError;
    return await onOk(this.value);
  }

  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param logProperties The log properties to use for logging if the onOk callback throws an error. 
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param _onError The callback to call if the result is an error result.
   */
  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => TNextOkValue,
    _onError: (error: never) => TErrorReturn
  ): TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn {
    void _onError;
    try {
      return onOk(this.value);
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * An async version of `foldCatchDefault`.
   *
   * If the onOk callback throws or rejects, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   */
  async foldCatchDefaultAsync<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onError: (error: never) => MaybePromise<TErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    void _onError;
    try {
      return await onOk(this.value);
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
  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    _onError: (error: never) => TOnErrorReturn
  ): TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn {
    void _onError;
    try {
      return onOk(this.value);
    } catch (err) {
      return onOkErrorResultFactory(err);
    }
  }

  /**
   * An async version of `foldCatch`.
   *
   * If the onOk callback throws or rejects, it is caught and the value returned from the onOkErrorResultFactory is returned.
   */
  async foldCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    _onError: (error: never) => MaybePromise<TOnErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    void _onError;
    try {
      return await onOk(this.value);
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
  matchNoCatch<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, never, TNextOkValue, TErrorReturn>
  ): TNextOkValue | TErrorReturn {
    return handlers.ok(this.value);
  }

  /**
   * An async version of `matchNoCatch`.
   */
  async matchNoCatchAsync<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, never, MaybePromise<TNextOkValue>, TErrorReturn>
  ): Promise<TNextOkValue | TErrorReturn> {
    return await handlers.ok(this.value);
  }

  /**
   * A named-parameter alternative to `foldCatchDefault`.
   * @param logProperties The log properties to use for logging if the handlers.ok callback throws an error.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, never, TNextOkValue, TErrorReturn>,
  ): TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn {
    return this.foldCatchDefault(logProperties, handlers.ok, handlers.error);
  }

  /**
   * An async version of `matchCatchDefault`.
   */
  async matchCatchDefaultAsync<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, never, MaybePromise<TNextOkValue>, TErrorReturn>,
  ): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    return await this.foldCatchDefaultAsync(logProperties, handlers.ok, handlers.error);
  }

  /**
   * A named-parameter alternative to `foldCatch`.
   */
  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, never, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  ): TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn {
    return this.foldCatch(handlers.ok, handlers.okErrorResultFactory, handlers.error);
  }

  /**
   * An async version of `matchCatch`.
   */
  async matchCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, never, MaybePromise<TNextOkValue>, TNextErrorDetails, TOnErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    return await this.foldCatchAsync(handlers.ok, handlers.okErrorResultFactory, handlers.error);
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining).
   */
  tap(onOk: (value: TOkValue) => void): this {
    onOk(this.value);
    return this;
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @returns a `ResultPromise` resolving to the original result instance (for fluent chaining).
   */
  tapAsync(onOk: (value: TOkValue) => MaybePromise<void>): ResultPromise<TOkValue, never> {
    return ResultPromise.fromPromise((async () => {
      await onOk(this.value);
      return this;
    })());
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   *
   * @param _onError The callback to call if the result is an error result.
   * @returns the original result instance (for fluent chaining).
   */
  tapError(_onError: (errorDetails: never) => void): this {
    void _onError;
    return this;
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   *
   * @param _onError The callback to call if the result is an error result.
   * @returns a `ResultPromise` resolving to the original result instance (for fluent chaining).
   */
  tapErrorAsync(_onError: (errorDetails: never) => MaybePromise<void>): ResultPromise<TOkValue, never> {
    void _onError;
    return ResultPromise.fromResult(this);
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => TNextOkValue): Result<TNextOkValue, never>;
  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => TNextOkValue): OkResult<TNextOkValue>{
    return new OkResult(onOk(this.value));
  }

  /**
   * An async version of `mapNoCatch`.
   */
  mapNoCatchAsync<TNextOkValue>(onOk: (value: TOkValue) => MaybePromise<TNextOkValue>): ResultPromise<Awaited<TNextOkValue>, never> {
    return ResultPromise.fromPromise(
      Promise.resolve(onOk(this.value)).then(
        (next) => new OkResult(next as Awaited<TNextOkValue>)
      )
    );
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapCatchDefault<TNextOkValue>(logProperties: StandardLogPropertiesCore, onOk: (value: TOkValue) => TNextOkValue): Result<TNextOkValue, TechnicalErrorResultDetails>;
  mapCatchDefault<TNextOkValue>(logProperties: StandardLogPropertiesCore, onOk: (value: TOkValue) => TNextOkValue): OkResult<TNextOkValue> | ErrorResult<TechnicalErrorResultDetails> {
    try {
      return new OkResult(onOk(this.value));
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * An async version of `mapCatchDefault`.
   */
  mapCatchDefaultAsync<TNextOkValue>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): ResultPromise<Awaited<TNextOkValue>, TechnicalErrorResultDetails> {
    return ResultPromise.fromPromise((async () => {
      try {
        return new OkResult(await onOk(this.value));
      } catch (err) {
        return Result.technicalError(logProperties, 'UNEXPECTED', err);
      }
    })());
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
  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => TNextOkValue,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): Result<TNextOkValue, TNextErrorDetails>;
  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => TNextOkValue,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): OkResult<TNextOkValue> | ErrorResult<TNextErrorDetails> {
    try {
      return new OkResult(onOk(this.value));
    } catch (err) {
      return errorResultFactory(err);
    }
  }

  /**
   * An async version of `mapCatch`.
   */
  mapCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultPromise<Awaited<TNextOkValue>, TNextErrorDetails> {
    return ResultPromise.fromPromise((async () => {
      try {
        return new OkResult(await onOk(this.value));
      } catch (err) {
        return errorResultFactory(err);
      }
    })());
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  mapError<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: never) => TNextErrorDetails
  ): Result<TOkValue, TNextErrorDetails> {
    void _onError;
    return this as unknown as Result<TOkValue, TNextErrorDetails>;
  }

  /**
   * An async version of `mapError`.
   */
  mapErrorAsync<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: never) => MaybePromise<TNextErrorDetails>
  ): ResultPromise<TOkValue, TNextErrorDetails> {
    void _onError;
    return ResultPromise.fromPromise(Promise.resolve(this));
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Result<TNextOkValue, TNextErrorDetails>
  ): Result<TNextOkValue, TNextErrorDetails> {
    return onOk(this.value);
  }

  /**
   * An async version of `andThenNoCatch`.
   */
  andThenNoCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>
  ): ResultPromise<TNextOkValue, TNextErrorDetails> {
    return ResultPromise.fromPromise(Promise.resolve(onOk(this.value)));
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Result<TNextOkValue, TNextErrorDetails>,
  ): Result<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    try {
      return onOk(this.value);
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * An async version of `andThenCatchDefault`.
   */
  andThenCatchDefaultAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    return ResultPromise.fromPromise<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails>((async () => {
      try {
        return await onOk(this.value);
      } catch (err) {
        return Result.technicalError(logProperties, 'UNEXPECTED', err);
      }
    })());
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught and the value from the given error result factory is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Result<TNextOkValue, TNextOkErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): Result<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      return onOk(this.value);
    } catch (err) {
      return errorResultFactory(err);
    }
  }

  /**
   * An async version of `andThenCatch`.
   */
  andThenCatchAsync<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultPromise<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails> {
    return ResultPromise.fromPromise<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails>((async () => {
      try {
        return await onOk(this.value);
      } catch (err) {
        return errorResultFactory(err);
      }
    })());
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
    _onError: (errorDetails: never) => Result<TNextOkValue, TNextErrorDetails>,
  ): Result<TOkValue | TNextOkValue, TNextErrorDetails> {
    void _onError;
    return this as unknown as Result<TOkValue, TNextErrorDetails>;
  }

  /**
   * An async version of `orElseNoCatch`.
   */
  orElseNoCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: never) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TOkValue | TNextOkValue, TNextErrorDetails> {
    void _onError;
    return ResultPromise.fromPromise(Promise.resolve(this));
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
    _logProperties: StandardLogPropertiesCore,
    _onError: (errorDetails: never) => Result<TNextOkValue, TNextErrorDetails>,
  ): Result<TOkValue | TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    void _logProperties;
    void _onError;
    return this as unknown as Result<TOkValue, TNextErrorDetails>;
  }

  /**
   * An async version of `orElseCatchDefault`.
   */
  orElseCatchDefaultAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _logProperties: StandardLogPropertiesCore,
    _onError: (errorDetails: never) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TOkValue | TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    void _logProperties;
    void _onError;
    return ResultPromise.fromPromise(Promise.resolve(this));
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
    _onError: (errorDetails: never) => Result<TNextOkValue, TNextErrorDetails>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): Result<TOkValue | TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    void _onError;
    void _errorResultFactory;
    return this as unknown as Result<TOkValue, TNextErrorDetails>;
  }

  /**
   * An async version of `orElseCatch`.
   */
  orElseCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onError: (errorDetails: never) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultPromise<TOkValue | TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    void _onError;
    void _errorResultFactory;
    return ResultPromise.fromPromise(Promise.resolve(this));
  }
}

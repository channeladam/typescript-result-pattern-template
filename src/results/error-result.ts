// Types
import type { AbstractErrorResultDetails } from './error-result-details/abstract-error-result-details';
import type { MaybePromise } from '../objects/object.types';
import type { StandardLogPropertiesCore } from '../logging/logging.types';

// Results
import { Result, type AllErrorResultDetails, type ErrorResultFactory, type MatchCatchDefaultHandlers, type MatchCatchHandlers, type MatchHandlers, type ResultOperations } from './result.types';
import { ResultDiscriminantTags } from './result.values';
import { ResultPromise } from './result-promise';

// Error Result Details discriminants
import { ErrorResultDetailsDiscriminantTags } from './error-result-details.types';

// Error Result Details
import type { ApiErrorResultDetails } from './error-result-details/api-error-result-details';
import type { AssertionFailedErrorResultDetails } from './error-result-details/assertion-failed-error-result-details';
import type { ShortCircuitedErrorResultDetails } from './error-result-details/short-circuited-error-result-details';
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';
import type { UserErrorResultDetails } from './error-result-details/user-error-result-details';

// Results
import { AbstractResult } from './abstract-result';

/**
 * A Result Pattern result that represents an error.
 */
export class ErrorResult<TErrorDetails extends AbstractErrorResultDetails> extends AbstractResult
    implements ResultOperations<never, TErrorDetails> {
  override readonly discriminantTag = ResultDiscriminantTags.ErrorResult;
  override readonly name = ErrorResult.name;
  override readonly isError = true as const;    // NOTE: this also is a discriminant tag.
  override readonly isOk = false as const; // NOTE: this also is a discriminant tag.
  readonly errorDetails: TErrorDetails;

  private static readonly _NOT_ROUTED = Symbol('ErrorResult.NOT_ROUTED');

  /**
   * Instantiates a new `ErrorResult`.
   * @param errorDetails 
   */
  constructor(errorDetails: TErrorDetails) {
    super();
    this.errorDetails = errorDetails;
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
  foldNoCatch<TNextOkValue, TErrorReturn>(
    _onOk: (value: never) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn,
  ): TErrorReturn {
    void _onOk;
    return onError(this.errorDetails);
  }

  /**
   * An async version of `foldNoCatch`.
   *
   * @returns a promise for the result of the callback if the result is an ok result, or the result of the error callback if the result is an error result.
   */
  async foldNoCatchAsync<TNextOkValue, TErrorReturn>(
    _onOk: (value: never) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): Promise<TNextOkValue | TErrorReturn> {
    void _onOk;
    return await onError(this.errorDetails);
  }

  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param logProperties The log properties to use for logging if the onOk callback throws an error. 
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param onError The callback to call if the result is an error result.
   */
  foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: never) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn): TErrorReturn {
      void _logProperties;
      void _onOk;
      return onError(this.errorDetails);
    }

  /**
   * An async version of `foldCatchDefault`.
   *
   * If the onOk callback throws or rejects, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   */
  async foldCatchDefaultAsync<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: never) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    void _logProperties;
    void _onOk;
    return await onError(this.errorDetails);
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
  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    _onOk: (value: never) => TNextOkValue,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn): TOnErrorReturn {
      void _onOk;
      void _onOkErrorResultFactory;
      return onError(this.errorDetails);
  }

  /**
   * An async version of `foldCatch`.
   *
   * If the onOk callback throws or rejects, it is caught and the value returned from the onOkErrorResultFactory is returned.
   */
  async foldCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    _onOk: (value: never) => MaybePromise<TNextOkValue>,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => MaybePromise<TOnErrorReturn>): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    void _onOk;
    void _onOkErrorResultFactory;
    return await onError(this.errorDetails);
  }

  private _dispatchStandardErrorHandlers<TErrorReturn>(handlers: {
    apiError?: (error: Extract<TErrorDetails, ApiErrorResultDetails>) => TErrorReturn;
    assertionFailedError?: (error: Extract<TErrorDetails, AssertionFailedErrorResultDetails>) => TErrorReturn;
    technicalError?: (error: Extract<TErrorDetails, TechnicalErrorResultDetails>) => TErrorReturn;
    userError?: (error: Extract<TErrorDetails, UserErrorResultDetails>) => TErrorReturn;
    shortCircuitedError?: (error: Extract<TErrorDetails, ShortCircuitedErrorResultDetails>) => TErrorReturn;
  }): TErrorReturn | typeof ErrorResult._NOT_ROUTED {
    switch (this.errorDetails.discriminantTag) {
      case ErrorResultDetailsDiscriminantTags.ApiError:
        return handlers.apiError
          ? handlers.apiError(this.errorDetails as Extract<TErrorDetails, ApiErrorResultDetails>)
          : ErrorResult._NOT_ROUTED;
      case ErrorResultDetailsDiscriminantTags.AssertionFailedError:
        return handlers.assertionFailedError
          ? handlers.assertionFailedError(this.errorDetails as Extract<TErrorDetails, AssertionFailedErrorResultDetails>)
          : ErrorResult._NOT_ROUTED;
      case ErrorResultDetailsDiscriminantTags.TechnicalError:
        return handlers.technicalError
          ? handlers.technicalError(this.errorDetails as Extract<TErrorDetails, TechnicalErrorResultDetails>)
          : ErrorResult._NOT_ROUTED;
      case ErrorResultDetailsDiscriminantTags.UserError:
        return handlers.userError
          ? handlers.userError(this.errorDetails as Extract<TErrorDetails, UserErrorResultDetails>)
          : ErrorResult._NOT_ROUTED;
      case ErrorResultDetailsDiscriminantTags.ShortCircuitedError:
        return handlers.shortCircuitedError
          ? handlers.shortCircuitedError(this.errorDetails as Extract<TErrorDetails, ShortCircuitedErrorResultDetails>)
          : ErrorResult._NOT_ROUTED;
      default:
        return ErrorResult._NOT_ROUTED;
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
    handlers: MatchHandlers<never, TErrorDetails, TNextOkValue, TErrorReturn>
  ): TNextOkValue | TErrorReturn {
    const routed = this._dispatchStandardErrorHandlers<TErrorReturn>(handlers);
    if (routed !== ErrorResult._NOT_ROUTED) {
      return routed;
    }
    return handlers.error(this.errorDetails);
  }

  /**
   * An async version of `matchNoCatch`.
   */
  matchNoCatchAsync<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<never, TErrorDetails, MaybePromise<TNextOkValue>, TErrorReturn>
  ): Promise<TNextOkValue | TErrorReturn> {
    const routed = this._dispatchStandardErrorHandlers<TErrorReturn>(handlers);
    if (routed !== ErrorResult._NOT_ROUTED) {
      return Promise.resolve(routed);
    }
    return Promise.resolve(handlers.error(this.errorDetails));
  }

  /**
   * A named-parameter alternative to `foldCatchDefault`.
   * @param logProperties The log properties to use for logging if the handlers.ok callback throws an error.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  matchCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<never, TErrorDetails, TNextOkValue, TErrorReturn>,
  ): TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn {
    const routed = this._dispatchStandardErrorHandlers<TErrorReturn>(handlers);
    if (routed !== ErrorResult._NOT_ROUTED) {
      return routed;
    }
    return handlers.error(this.errorDetails);
  }

  /**
   * An async version of `matchCatchDefault`.
   */
  async matchCatchDefaultAsync<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<never, TErrorDetails, MaybePromise<TNextOkValue>, TErrorReturn>,
  ): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    void _logProperties;
    const routed = this._dispatchStandardErrorHandlers<TErrorReturn>(handlers);
    if (routed !== ErrorResult._NOT_ROUTED) {
      return routed;
    }
    return await handlers.error(this.errorDetails);
  }

  /**
   * A named-parameter alternative to `foldCatch`.
   */
  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<never, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  ): TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn {
    const routed = this._dispatchStandardErrorHandlers<TOnErrorReturn>(handlers);
    if (routed !== ErrorResult._NOT_ROUTED) {
      return routed;
    }
    return handlers.error(this.errorDetails);
  }

  /**
   * An async version of `matchCatch`.
   */
  async matchCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<never, TErrorDetails, MaybePromise<TNextOkValue>, TNextErrorDetails, TOnErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    const routed = this._dispatchStandardErrorHandlers<TOnErrorReturn>(handlers);
    if (routed !== ErrorResult._NOT_ROUTED) {
      return routed;
    }
    return await handlers.error(this.errorDetails);
  }


  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   *
   * @param _onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining).
   */
  tap(_onOk: (value: never) => void): this {
    void _onOk;
    return this;
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   *
   * @param _onOk The callback to call if the result is an ok result.
   * @returns a `ResultPromise` resolving to the original result instance (for fluent chaining).
   */
  tapAsync(_onOk: (value: never) => MaybePromise<void>): ResultPromise<never, TErrorDetails> {
    void _onOk;
    return ResultPromise.fromPromise(Promise.resolve(this));
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   *
   * @param onError The callback to call if the result is an error result.
   * @returns the original result instance (for fluent chaining).
   */
  tapError(onError: (errorDetails: TErrorDetails) => void): this {
    onError(this.errorDetails);
    return this;
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   *
   * @param onError The callback to call if the result is an error result.
   * @returns a `ResultPromise` resolving to the original result instance (for fluent chaining).
   */
  tapErrorAsync(onError: (errorDetails: TErrorDetails) => MaybePromise<void>): ResultPromise<never, TErrorDetails> {
    return ResultPromise.fromPromise((async () => {
      await onError(this.errorDetails);
      return this;
    })());
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapNoCatch<TNextOkValue>(_onOk: (value: never) => TNextOkValue): ErrorResult<TErrorDetails>;
  mapNoCatch<TNextOkValue>(_onOk: (value: never) => TNextOkValue): Result<TNextOkValue, TErrorDetails> {
    void _onOk;
    return this;
  }

  /**
   * An async version of `mapNoCatch`.
   */
  mapNoCatchAsync<TNextOkValue>(_onOk: (value: never) => MaybePromise<TNextOkValue>): ResultPromise<Awaited<TNextOkValue>, TErrorDetails> {
    void _onOk;
    return ResultPromise.fromPromise(Promise.resolve(this));
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapCatchDefault<TNextOkValue>(_logProperties: StandardLogPropertiesCore, _onOk: (value: never) => TNextOkValue): ErrorResult<TErrorDetails | TechnicalErrorResultDetails>;
  mapCatchDefault<TNextOkValue>(_logProperties: StandardLogPropertiesCore, _onOk: (value: never) => TNextOkValue): Result<TNextOkValue, TErrorDetails | TechnicalErrorResultDetails> {
    void _logProperties;
    void _onOk;
    return this;
  }

  /**
   * An async version of `mapCatchDefault`.
   */
  mapCatchDefaultAsync<TNextOkValue>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: never) => MaybePromise<TNextOkValue>
  ): ResultPromise<Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails> {
    void _logProperties;
    void _onOk;
    return ResultPromise.fromPromise(Promise.resolve(this));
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
    _onOk: (value: never) => TNextOkValue,
    _errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ErrorResult<TNextErrorDetails | TErrorDetails>;
  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onOk: (value: never) => TNextOkValue,
    _errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): Result<TNextOkValue, TNextErrorDetails | TErrorDetails> {
    void _onOk;
    void _errorResultFactory;
    return this;
  }

  /**
   * An async version of `mapCatch`.
   */
  mapCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onOk: (value: never) => MaybePromise<TNextOkValue>,
    _errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultPromise<Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails> {
    void _onOk;
    void _errorResultFactory;
    return ResultPromise.fromPromise(Promise.resolve(this));
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  mapError<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): Result<never, TNextErrorDetails> {
    return new ErrorResult(onError(this.errorDetails));
  }

  /**
   * An async version of `mapError`.
   */
  mapErrorAsync<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultPromise<never, TNextErrorDetails> {
    return ResultPromise.fromPromise((async () => {
      return new ErrorResult(await onError(this.errorDetails));
    })());
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onOk: (value: never) => Result<TNextOkValue, TNextErrorDetails>
  ): Result<TNextOkValue, TNextErrorDetails> {
    void _onOk;
    return this as unknown as Result<TNextOkValue, TNextErrorDetails>;
  }

  /**
   * An async version of `andThenNoCatch`.
   */
  andThenNoCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onOk: (value: never) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>
  ): ResultPromise<TNextOkValue, TNextErrorDetails> {
    void _onOk;
    return ResultPromise.fromPromise(Promise.resolve(this as unknown as Result<TNextOkValue, TNextErrorDetails>));
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: never) => Result<TNextOkValue, TNextErrorDetails>,
  ): Result<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    void _logProperties;
    void _onOk;
    return this as unknown as Result<TNextOkValue, TNextErrorDetails>;
  }

  /**
   * An async version of `andThenCatchDefault`.
   */
  andThenCatchDefaultAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: never) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    void _logProperties;
    void _onOk;
    return ResultPromise.fromPromise(Promise.resolve(this as unknown as Result<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails>));
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught and the value from the given error result factory is returned.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onOk: (value: never) => Result<TNextOkValue, TNextOkErrorDetails>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): Result<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails | TErrorDetails> {
    void _onOk;
    void _errorResultFactory;
    return this as unknown as Result<TNextOkValue, TErrorDetails>;
  }

  /**
   * An async version of `andThenCatch`.
   */
  andThenCatchAsync<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    _onOk: (value: never) => MaybePromise<Result<TNextOkValue, TNextOkErrorDetails>>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultPromise<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails | TErrorDetails> {
    void _onOk;
    void _errorResultFactory;
    return ResultPromise.fromPromise(Promise.resolve(this as unknown as Result<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails | TErrorDetails>));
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
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): Result<TNextOkValue, TNextErrorDetails> {
    return onError(this.errorDetails);
  }

  /**
   * An async version of `orElseNoCatch`.
   */
  orElseNoCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TNextOkValue, TNextErrorDetails> {
    return ResultPromise.fromPromise(Promise.resolve(onError(this.errorDetails)) as Promise<Result<TNextOkValue, TNextErrorDetails>>);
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
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): Result<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    try {
      return onError(this.errorDetails);
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * An async version of `orElseCatchDefault`.
   */
  orElseCatchDefaultAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    return ResultPromise.fromPromise((async () => {
      try {
        return await onError(this.errorDetails);
      } catch (err) {
        return Result.technicalError(logProperties, 'UNEXPECTED', err) as unknown as Result<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails>;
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
  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): Result<TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      return onError(this.errorDetails);
    } catch (err) {
      return errorResultFactory(err);
    }
  }

  /**
   * An async version of `orElseCatch`.
   */
  orElseCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultPromise<TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    return ResultPromise.fromPromise((async () => {
      try {
        return await onError(this.errorDetails);
      } catch (err) {
        return errorResultFactory(err) as unknown as Result<TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails>;
      }
    })());
  }
}

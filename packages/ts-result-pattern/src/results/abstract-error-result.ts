// Types
import type { AbstractErrorResultDetails } from './error-result-details/abstract-error-result-details';
import type { MaybePromise } from '../objects/object.types';
import type { StandardLogPropertiesCore } from '../logging/logging.types';

// Results
import { Result, type AllErrorResultDetails, type ErrorResultFactory, type MatchCatchDefaultHandlers, type MatchCatchHandlers, type MatchHandlers, type ResultLike, type ResultOperations } from './result.types';
import { ResultDiscriminantTags } from './result.values';
import { AbstractResultLikePromise } from './abstract-result-like-promise';

// Utilities
import { ObjectUtils } from '../objects/object.utilities';

// Error Result Details discriminants
import { ErrorResultDetailsDiscriminantTags } from './error-result-details.types';
import { dispatchCustomErrorHandler, ERROR_HANDLER_NOT_ROUTED } from '../../configuration';

// Error Result Details
import type { AssertionFailedErrorResultDetails } from './error-result-details/assertion-failed-error-result-details';
import type { ShortCircuitedErrorResultDetails } from './error-result-details/short-circuited-error-result-details';
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';
import type { UserErrorResultDetails } from './error-result-details/user-error-result-details';

// Results
import { AbstractResult } from './abstract-result';

/**
 * A Result Pattern result that represents an error.
 * @typeParam TErrorDetails The type of the error details.
 * @typeParam TOkValue Phantom type for ok value (used for union type compatibility).
 */
export class AbstractErrorResult<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never> extends AbstractResult
    implements ResultOperations<TOkValue, TErrorDetails> {
  override readonly discriminantTag = ResultDiscriminantTags.ErrorResult;
  override readonly name = AbstractErrorResult.name;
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
  /**
   * @returns a promise for the result of the callback if the result is an ok result, or the result of the error callback if the result is an error result.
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
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param onError The callback to call if the result is an error result.
   */
  foldCatchDefault<TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: TOkValue) => never,
    onError: (error: TErrorDetails) => TErrorReturn
  ): void | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => Promise<TErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn>;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails>> | TErrorReturn;    

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn
  ): TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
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
    _onOk: (value: TOkValue) => never,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): void | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    _onOk: (value: TOkValue) => Promise<TNextOkValue>,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => Promise<TOnErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    _onOk: (value: TOkValue) => Promise<TNextOkValue>,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<TNextErrorDetails>> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    _onOk: (value: TOkValue) => TNextOkValue,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    _onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    _onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => MaybePromise<TOnErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    void _onOk;
    void _onOkErrorResultFactory;
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      // Ensure a native promise is returned and resolution happens in the microtask queue consistently.
      return Promise.resolve(out);
    }
    return out;
  }

  // TODO: provide a mechanism for this to be extensible 
  private _dispatchStandardErrorHandlers<TErrorReturn>(handlers: {
    // apiError?: (error: Extract<TErrorDetails, ApiErrorResultDetails>) => MaybePromise<TErrorReturn>;
    assertionFailedError?: (error: Extract<TErrorDetails, AssertionFailedErrorResultDetails>) => MaybePromise<TErrorReturn>;
    technicalError?: (error: Extract<TErrorDetails, TechnicalErrorResultDetails>) => MaybePromise<TErrorReturn>;
    userError?: (error: Extract<TErrorDetails, UserErrorResultDetails>) => MaybePromise<TErrorReturn>;
    shortCircuitedError?: (error: Extract<TErrorDetails, ShortCircuitedErrorResultDetails>) => MaybePromise<TErrorReturn>;
  }): TErrorReturn | typeof AbstractErrorResult._NOT_ROUTED | Promise<TErrorReturn> {
    switch (this.errorDetails.discriminantTag) {
      // case ErrorResultDetailsDiscriminantTags.ApiError:
      //   return handlers.apiError
      //     ? handlers.apiError(this.errorDetails as Extract<TErrorDetails, ApiErrorResultDetails>)
      //     : this._dispatchCustomErrorHandler();
      case ErrorResultDetailsDiscriminantTags.AssertionFai:
        return handlers.assertionFailedError
          ? handlers.assertionFailedError(this.errorDetails as Extract<TErrorDetails, AssertionFailedErrorResultDetails>)
          : this._dispatchCustomErrorHandler();
      case ErrorResultDetailsDiscriminantTags.TechnicalError:
        return handlers.technicalError
          ? handlers.technicalError(this.errorDetails as Extract<TErrorDetails, TechnicalErrorResultDetails>)
          : this._dispatchCustomErrorHandler();
      case ErrorResultDetailsDiscriminantTags.UserError:
        return handlers.userError
          ? handlers.userError(this.errorDetails as Extract<TErrorDetails, UserErrorResultDetails>)
          : this._dispatchCustomErrorHandler();
      case ErrorResultDetailsDiscriminantTags.ShortCircuitedError:
        return handlers.shortCircuitedError
          ? handlers.shortCircuitedError(this.errorDetails as Extract<TErrorDetails, ShortCircuitedErrorResultDetails>)
          : this._dispatchCustomErrorHandler();
      default:
        return this._dispatchCustomErrorHandler();
    }
  }

  private _dispatchCustomErrorHandler<TErrorReturn>(): TErrorReturn | typeof AbstractErrorResult._NOT_ROUTED | Promise<TErrorReturn> {
    const routed = dispatchCustomErrorHandler<TErrorReturn>(this.errorDetails.discriminantTag, this.errorDetails);
    if (routed === ERROR_HANDLER_NOT_ROUTED) {
      return AbstractErrorResult._NOT_ROUTED;
    }
    return routed;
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
  ): Promise<TNextOkValue | TErrorReturn>;

  matchNoCatch<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>
  ): TNextOkValue | TErrorReturn;

  matchNoCatch<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, MaybePromise<TErrorReturn>>
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    const routed = this._dispatchStandardErrorHandlers<TErrorReturn>(handlers);
    if (routed !== AbstractErrorResult._NOT_ROUTED) {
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
    _logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, MaybePromise<TErrorReturn>>,
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    void _logProperties;
    const routed = this._dispatchStandardErrorHandlers<TErrorReturn>(handlers);
    if (routed !== AbstractErrorResult._NOT_ROUTED) {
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
    const routed = this._dispatchStandardErrorHandlers<MaybePromise<TOnErrorReturn>>(handlers);
    if (routed !== AbstractErrorResult._NOT_ROUTED) {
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
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): AbstractResultLikePromise<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => unknown): this;  

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | AbstractResultLikePromise<TOkValue, TErrorDetails> {
    if (ObjectUtils.isAsyncFunction(onOk)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void onOk;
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
    _logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | TechnicalErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails> {
    // For error results, tap methods are no-ops
    if (ObjectUtils.isAsyncFunction(onOk)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void onOk;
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
    // For error results, tap methods are no-ops
    if (ObjectUtils.isAsyncFunction(onOk)) {
      return AbstractResultLikePromise.fromResult(this);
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
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => Promise<unknown>): AbstractResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): this;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | AbstractResultLikePromise<TOkValue, TErrorDetails> {
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return AbstractResultLikePromise.fromPromise(Promise.resolve(out).then(() => this));
    }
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
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | TechnicalErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails>(
          Promise.resolve(out)
            .then(() => this)
            .catch(
              (err) => Result.technicalError(logProperties, 'UNEXPECTED', err)
            )
        );
      }
      return this;
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
    }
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
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails>(
          Promise.resolve(out)
            .then(() => this)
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

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => Promise<TNextOkValue>): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => TNextOkValue): ResultLike<TNextOkValue, TErrorDetails>;

  mapNoCatch<TNextOkValue>(_onOk: (value: TOkValue) => MaybePromise<TNextOkValue>):
      | ResultLike<void | TNextOkValue, TErrorDetails>
      | AbstractResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return AbstractResultLikePromise.fromResult(this as unknown as AbstractErrorResult<TErrorDetails, Awaited<TNextOkValue>>);
    }
    void _onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>;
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
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TechnicalErrorResultDetails>
      | AbstractResultLikePromise<void | Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails> {
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return AbstractResultLikePromise.fromResult(this as unknown as AbstractErrorResult<TErrorDetails, Awaited<TNextOkValue>>);
    }
    void _logProperties;
    void _onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails, TNextOkValue>;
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
    _onOk: (value: TOkValue) => MaybePromise<void | TNextOkValue>,
    _errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ):
      | ResultLike<void | TOkValue, TErrorDetails | TNextErrorDetails>
      | AbstractResultLikePromise<void | TOkValue, TErrorDetails | TNextErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return AbstractResultLikePromise.fromResult(this);
    }
    void _onOk;
    void _errorResultFactory;
    return this;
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
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): 
      | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>
      | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return AbstractResultLikePromise.fromPromise(Promise.resolve(out).then((next) => new AbstractErrorResult(next)));
    }
    return new AbstractErrorResult(out);
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   */
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>(
          Promise.resolve(out)
            .then((next) => new AbstractErrorResult(next))
            .catch((err) => Result.technicalError(logProperties, 'UNEXPECTED', err))
        );
      }
      return new AbstractErrorResult(out);
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
    }
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught and the value from the given error result factory is returned.
   */
  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>(
          Promise.resolve(out)
            .then((next) => new AbstractErrorResult(next))
            .catch((err) => errorResultFactory(err))
        );
      }
      return new AbstractErrorResult(out);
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
    _onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextErrorDetails>>
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return AbstractResultLikePromise.fromResult(this as unknown as AbstractErrorResult<TErrorDetails | TNextErrorDetails, TNextOkValue>);
    }
    void _onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails | TNextErrorDetails, TNextOkValue>;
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
    _logProperties: StandardLogPropertiesCore,
    _onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>
      | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> {
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      void _logProperties;
      return AbstractResultLikePromise.fromResult(this as unknown as AbstractErrorResult<TErrorDetails | TNextErrorDetails, TNextOkValue>);
    }
    void _logProperties;
    void _onOk;
    return this as unknown as AbstractErrorResult<TErrorDetails | TNextErrorDetails, TNextOkValue>;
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
    _onOk: (value: TOkValue) => MaybePromise<void | Result<TNextOkValue, TNextOkErrorDetails>>,
    _errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>
      | AbstractResultLikePromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails> {
    if (ObjectUtils.isAsyncFunction(_onOk)) {
      return AbstractResultLikePromise.fromResult(this as unknown as AbstractErrorResult<TErrorDetails | TNextOkErrorDetails, TNextOkValue>);
    }
    void _onOk;
    void _errorResultFactory;
    return this as unknown as AbstractErrorResult<TErrorDetails | TNextOkErrorDetails, TNextOkValue>;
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
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>
      | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    const out = onError(this.errorDetails);
    if (ObjectUtils.isPromiseLike(out)) {
      return AbstractResultLikePromise.fromPromise(Promise.resolve(out));
    }
    return out;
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
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>
      | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails>(
          Promise.resolve(out).catch((err) =>
            Result.technicalError(logProperties, 'UNEXPECTED', err)
          )
        );
      }
      return out;
    } catch (err) {
      return Result.technicalError(logProperties, 'UNEXPECTED', err);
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
  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<Result<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ):
      | ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>
      | AbstractResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    try {
      const out = onError(this.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return AbstractResultLikePromise.fromPromise<TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails>(
          Promise.resolve(out).catch((err) => errorResultFactory(err))
        );
      }
      return out;
    } catch (err) {
      return errorResultFactory(err);
    }
  }
}

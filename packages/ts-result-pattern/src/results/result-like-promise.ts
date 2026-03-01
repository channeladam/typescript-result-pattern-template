// Types
import type { ErrorResultFactory, MatchHandlers, MatchCatchHandlers, LogPropertiesObject } from './result.types';
import type { MaybePromise } from '../objects/object.types';

// Error Result Details
import type { AbstractErrorResultDetails } from './abstract-error-result-details';

// Results
import type { ResultLike } from './result.types';
import { AbstractErrorResult } from './abstract-error-result';

// Utilities
import { ObjectUtils } from '../objects/object.utilities';

/**
 * A composition-based wrapper around `Promise<ResultLike<...>>` that supports fluent async chaining.
 */
export class ResultLikePromise<
  TOkValue = unknown,
  TErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails
>
  implements PromiseLike<ResultLike<TOkValue, TErrorDetails>> {

  /** */
  private readonly _inner: Promise<ResultLike<TOkValue, TErrorDetails>>;

  /**
   * Wraps an existing `Promise<ResultLike<...>>` in a `ResultPromise`.
   */
  static fromPromise<
    TOkValue,
    TErrorDetails extends AbstractErrorResultDetails
  >(
    promise: Promise<ResultLike<TOkValue, TErrorDetails>>
  ): ResultLikePromise<TOkValue, TErrorDetails> {
    return new ResultLikePromise(promise);
  }

  /**
   * Wraps an existing `ResultLike<...>` in a `ResultPromise`.
   */
  static fromResult<
    TOkValue,
    TErrorDetails extends AbstractErrorResultDetails
  >(
    result: ResultLike<TOkValue, TErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails> {
    return new ResultLikePromise(Promise.resolve(result));
  }

  /**
   * Wraps a `DefinedResultLike<...>` or `Promise<DefinedResultLike<...>>` in a `ResultLikePromise`.
   * This is a unified method that can handle both synchronous and asynchronous results.
   */
  static from<
    TOkValue,
    TErrorDetails extends AbstractErrorResultDetails
  >(
    resultOrPromise: MaybePromise<ResultLike<TOkValue, TErrorDetails>>
  ): ResultLikePromise<TOkValue, TErrorDetails> {
    if (ObjectUtils.isPromiseLike(resultOrPromise)) {
      return ResultLikePromise.fromPromise(resultOrPromise as Promise<ResultLike<TOkValue, TErrorDetails>>);
    }
    return ResultLikePromise.fromResult(resultOrPromise as ResultLike<TOkValue, TErrorDetails>);
  }

  /**
   * Creates a new `ResultLikePromise` wrapping the provided promise.
   */
  constructor(promise: Promise<ResultLike<TOkValue, TErrorDetails>>) {
    this._inner = promise;
  }

  /**
   * Unwraps the underlying `Promise<ResultLike<...>>`.
   */
  unwrap(): Promise<ResultLike<TOkValue, TErrorDetails>> {
    return this._inner;
  }

  /**
   * A `then` implementation so the wrapper is awaitable and Promise-like.
   */
  then<TResult1 = ResultLike<TOkValue, TErrorDetails>, TResult2 = never>(
    onfulfilled?: ((value: ResultLike<TOkValue, TErrorDetails>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this._inner.then(onfulfilled, onrejected);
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
  ): void | TNextOkValue | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): MaybePromise<void | TNextOkValue | TErrorReturn>;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    return this._inner.then((res) => Promise.resolve(res.foldNoCatch(onOk, onError)));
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
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
    return this._inner.then((res) => Promise.resolve(res.foldCatchDefault(logProperties, onOk, onError)));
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
    onError: (error: TErrorDetails) => MaybePromise<TOnErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    return this._inner.then((res) => Promise.resolve(res.foldCatch(onOk, onOkErrorResultFactory, onError)));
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
    return this._inner.then((res) => Promise.resolve(res.matchNoCatch(handlers)));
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
    return this._inner.then((res) => Promise.resolve(res.matchCatchDefault(logProperties, handlers)));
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
    return this._inner.then((res) => Promise.resolve(res.matchCatch(handlers)));
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => unknown): ResultLikePromise<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): ResultLikePromise<TOkValue, TErrorDetails> {
    return ResultLikePromise.fromPromise(this._inner.then((res) => Promise.resolve(res.tapNoCatch(onOk))));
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
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    return ResultLikePromise.fromPromise(this._inner.then((res) => Promise.resolve(res.tapCatchDefault(logProperties, onOk))));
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
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    return ResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails>(
      this._inner.then((res) => {
        if (res.isOk) {
          return res.tapCatch((value: TOkValue) => Promise.resolve(onOk(value)), errorResultFactory);
        }
        return res;
      })
    );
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

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): ResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): ResultLikePromise<TOkValue, TErrorDetails> {
    return ResultLikePromise.fromPromise(this._inner.then((res) => Promise.resolve(res.tapErrorNoCatch(onError))));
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
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => Promise.resolve(res.tapErrorCatchDefault(logProperties, onError)))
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
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails> {
    return ResultLikePromise.fromPromise<TOkValue, TErrorDetails | TNextErrorDetails>(
      this._inner.then((res) =>
        Promise.resolve(
          res.isError
            ? res.tapErrorCatch((err: TErrorDetails) => Promise.resolve(onError(err)), errorResultFactory)
            : res
        )
      )
    );
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => Promise<TNextOkValue>): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => TNextOkValue): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => MaybePromise<TNextOkValue>): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails>;
  
  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => MaybePromise<TNextOkValue>): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails> {
    return ResultLikePromise.fromPromise<Awaited<TNextOkValue>, TErrorDetails>(
      this._inner.then((res) => res.mapNoCatch((value: TOkValue) => Promise.resolve(onOk(value))))
    );
  }

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapCatchDefault<TNextOkValue>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<TNextOkValue>
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => TNextOkValue
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.mapCatchDefault(logProperties, (value: TOkValue) => Promise.resolve(onOk(value))))
    );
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
  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | TNextErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => TNextOkValue,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | TNextErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | TNextErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | TNextErrorDetails> {
    return ResultLikePromise.fromPromise<Awaited<TNextOkValue>, TErrorDetails | TNextErrorDetails>(
      this._inner.then((res) => res.mapCatch((value: TOkValue) => Promise.resolve(onOk(value)), errorResultFactory))
    );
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
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.mapErrorNoCatch((errorDetails: TErrorDetails) => Promise.resolve(onError(errorDetails))))
    );
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   */
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | AbstractErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | AbstractErrorResultDetails>;
    
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | AbstractErrorResultDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.mapErrorCatchDefault(logProperties, (errorDetails: TErrorDetails) => Promise.resolve(onError(errorDetails))))
    );
  }

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught and the value from the given error result factory is returned.
   */
  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails | TErrorResultFactoryErrorDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.mapErrorCatch((errorDetails: TErrorDetails) => Promise.resolve(onError(errorDetails)), errorResultFactory))
    );
  }

  /**
   * A monadic bind / flatMap operator to sequence/chain operations that each return a Result.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always returns the current error details - the same as map(). 
   */
  andThenNoCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => never
  ): ResultLikePromise<void, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<ResultLike<TNextOkValue, TNextErrorDetails>>
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => ResultLike<TNextOkValue, TNextErrorDetails>
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>
  ): ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.andThenNoCatch((value: TOkValue) => Promise.resolve(onOk(value))))
    );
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
  ): ResultLikePromise<void, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>>,
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>,
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.andThenCatchDefault(logProperties, (value: TOkValue) => Promise.resolve(onOk(value))))
    );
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
  ): ResultLikePromise<void, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<ResultLike<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => ResultLike<TNextOkValue, TNextOkErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<void | ResultLike<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails> {
    return ResultLikePromise.fromPromise<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>(
      this._inner.then(
        (res) => res.andThenCatch((value: TOkValue) => Promise.resolve(onOk(value)), errorResultFactory) as ResultLike<void | TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>
      )
    );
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
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.orElseNoCatch((errorDetails: TErrorDetails) => Promise.resolve(onError(errorDetails))))
    );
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
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails>(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | AbstractErrorResultDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.orElseCatchDefault(logProperties, (errorDetails: TErrorDetails) => Promise.resolve(onError(errorDetails))))
    );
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
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<ResultLike<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    return ResultLikePromise.fromPromise(
      this._inner.then((res) => res.orElseCatch((errorDetails: TErrorDetails) => Promise.resolve(onError(errorDetails)), errorResultFactory))
    );
  }
}

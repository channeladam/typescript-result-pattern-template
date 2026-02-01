// Types
import type { AllErrorResultDetails, ErrorResultFactory, MatchHandlers, MatchCatchDefaultHandlers, MatchCatchHandlers, ResultLike } from './result.types';
import type { MaybePromise } from '../objects/object.types';
import type { StandardLogPropertiesCore } from '../logging/logging.types';

// Errors
import { UnreachableError } from '../errors/unreachable-error';

// Error Result Details
import type { AbstractErrorResultDetails } from './error-result-details/abstract-error-result-details';
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';

// Results
import { Result } from './result.types';
import { AbstractErrorResult } from './abstract-error-result';
import { AbstractOkResult } from './abstract-ok-result';

// Utilities
import { ObjectUtils } from '../objects/object.utilities';

/**
 * A composition-based wrapper around `Promise<ResultLike<...>>` that supports fluent async chaining.
 */
export class AbstractResultLikePromise<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>
  implements PromiseLike<ResultLike<TOkValue, TErrorDetails>> {

  /** */
  private readonly _inner: Promise<ResultLike<TOkValue, TErrorDetails>>;

  /** */
  private static _unreachableOkHandler<TOkValue, TNextOkValue>(): (value: TOkValue) => TNextOkValue {
    return () => {
      throw new UnreachableError();
    };
  }

  // /** */
  // private static _unreachableErrorHandler<TErrorDetails, TNextErrorReturn>(): (error: TErrorDetails) => TNextErrorReturn {
  //   return () => {
  //     throw new UnreachableError();
  //   };
  // }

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
   * Wraps an existing `Promise<ResultLike<...>>` in a `ResultPromise`.
   */
  static fromPromise<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    promise: Promise<ResultLike<TOkValue, TErrorDetails>>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails> {
    return new AbstractResultLikePromise(promise);
  }

  /**
   * Wraps an existing `ResultLike<...>` in a `ResultPromise`.
   */
  static fromResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    result: ResultLike<TOkValue, TErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails> {
    return new AbstractResultLikePromise(Promise.resolve(result));
  }

  /**
   * Wraps a `ResultLike<...>` or `Promise<ResultLike<...>>` in a `ResultLikePromise`.
   * This is a unified method that can handle both synchronous and asynchronous results.
   */
  static from<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TPromiseErrorDetails extends AbstractErrorResultDetails = TErrorDetails>(
    resultOrPromise: MaybePromise<ResultLike<TOkValue, TErrorDetails>> | MaybePromise<ResultLike<TOkValue, TPromiseErrorDetails>>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | TPromiseErrorDetails> {
    if (ObjectUtils.isPromiseLike(resultOrPromise)) {
      return AbstractResultLikePromise.fromPromise<TOkValue, TErrorDetails | TPromiseErrorDetails>(resultOrPromise);
    } else {
      return AbstractResultLikePromise.fromResult<TOkValue, TErrorDetails | TPromiseErrorDetails>(resultOrPromise);
    }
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
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    return this._inner.then((res) => res.foldNoCatch(onOk, onError));
  }

  /**
   * A functional style method to process and unwrap a `Result` using callbacks (as opposed to using if/else branches to check isOk).
   * @param logProperties The log properties to use for logging if the onOk callback throws an error. 
   * @param onOk The callback to call if the result is an ok result.
   *             If the callback throws an error, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   * @param onError The callback to call if the result is an error result.
   */
  foldCatchDefault<TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => never,
    onError: (error: TErrorDetails) => TErrorReturn
  ): void | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => Promise<TErrorReturn>
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn>;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails>> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn
  ): TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    return this._inner.then((res) => res.foldCatchDefault(logProperties, onOk, onError));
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
  ): MaybePromise<void | TNextOkValue | AbstractErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    return this._inner.then((res) => res.foldCatch(onOk, onOkErrorResultFactory, onError));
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
    handlers: MatchHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, TErrorReturn>
  ): MaybePromise<void | TNextOkValue | TErrorReturn> {
    return this._inner.then((res) => res.matchNoCatch(handlers));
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
    return this._inner.then((res) => res.matchCatchDefault(logProperties, handlers));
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
    return this._inner.then((res) => res.matchCatch(handlers));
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
    return AbstractResultLikePromise.fromPromise(this._inner.then((res) => Promise.resolve(res.tapNoCatch(onOk))));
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
    return AbstractResultLikePromise.fromPromise(
      this._inner.then((res) => {
        return res.tapCatchDefault(logProperties, onOk);
      })
    );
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
    return AbstractResultLikePromise.from(
      this._inner.then((res) => {
        if (res.isError) {
          return res;
        }
        return res.tapCatch(onOk, errorResultFactory);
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
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => Promise<unknown>): AbstractResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): this;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | AbstractResultLikePromise<TOkValue, TErrorDetails> {
    return AbstractResultLikePromise.fromPromise(this._inner.then((res) => Promise.resolve(res.tapErrorNoCatch(onError))));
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
    return AbstractResultLikePromise.fromPromise(this._inner.then((res) => Promise.resolve(res.tapErrorCatchDefault(logProperties, onError))));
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
    return AbstractResultLikePromise.fromPromise(
      this._inner.then((res) =>
        Promise.resolve(res.tapErrorCatch((err) => Promise.resolve(onError(err)), errorResultFactory))
      )
    );
  }

  /**
   * An async version of `mapNoCatch`.
   * @param onOk The callback to call if the result is an ok result.
   * @returns a `ResultPromise` resolving to the mapped result.
   */
  mapNoCatch<TNextOkValue>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails> {
    return AbstractResultLikePromise.fromPromise<Awaited<TNextOkValue>, TErrorDetails>(this._inner.then(async (res) => {
      if (res.isError) {
        return res as AbstractErrorResult<TErrorDetails>;
      }
      const out = onOk(res.value);
      const next = await Promise.resolve(out);
      return new AbstractOkResult(next);
    }));
  }  

  /**
   * An async version of `mapCatchDefault`.
   * @param logProperties The log properties to use if the ok handler throws.
   * @param onOk The callback to call if the result is an ok result.
   * @returns a `ResultPromise` resolving to the mapped result.
   */
  mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails> {
    return AbstractResultLikePromise.fromPromise<Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails>(this._inner.then(async (res) => {
      if (res.isError) {
        return res as AbstractErrorResult<TErrorDetails>;
      }
      try {
        const out = onOk(res.value);
        const next = await Promise.resolve(out);
        return new AbstractOkResult(next);
      } catch (err) {
        return Result.technicalError(logProperties, 'UNEXPECTED', err);
      }
    }));
  }

  /**
   * An async version of `mapCatch`.
   * @param onOk The callback to call if the result is an ok result.
   * @param errorResultFactory The error result factory to use if the ok handler throws.
   * @returns a `ResultPromise` resolving to the mapped result.
   */
  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): AbstractResultLikePromise<Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails> {
    return AbstractResultLikePromise.fromPromise<Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails>(this._inner.then(async (res) => {
      if (res.isError) {
        return res as AbstractErrorResult<TErrorDetails>;
      }
      try {
        const out = onOk(res.value);
        const next = await Promise.resolve(out);
        return new AbstractOkResult(next);
      } catch (err) {
        return errorResultFactory(err);
      }
    }));
  }

  /**
   * An async version of `mapErrorNoCatch`.
   * @param onError The callback to call if the result is an error result.
   * @returns a `ResultPromise` resolving to the mapped result.
   */
  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails> {
    return AbstractResultLikePromise.fromPromise<TOkValue, Awaited<TNextErrorDetails> | TErrorDetails>(this._inner.then(async (res) => {
      if (res.isOk) {
        return res as AbstractOkResult<TOkValue>;
      }
      const out = onError(res.errorDetails);
      const next = await Promise.resolve(out);
      return new AbstractErrorResult(next);
    }));
  }

  /**
   * An async version of `mapErrorCatchDefault`.
   * @param logProperties The log properties to use if the error handler throws.
   * @param onError The callback to call if the result is an error result.
   * @returns a `ResultPromise` resolving to the mapped result.
   */
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | Awaited<TNextErrorDetails> | TechnicalErrorResultDetails> {
    return AbstractResultLikePromise.fromPromise<TOkValue, TErrorDetails | Awaited<TNextErrorDetails> | TechnicalErrorResultDetails>(this._inner.then(async (res) => {
      if (res.isOk) {
        return res as AbstractOkResult<TOkValue>;
      }
      try {
        const out = onError(res.errorDetails);
        const next = await Promise.resolve(out);
        return new AbstractErrorResult(next as Awaited<TNextErrorDetails>);
      } catch (err) {
        return Result.technicalError(logProperties, 'UNEXPECTED', err);
      }
    }));
  }

  /**
   * An async version of `mapErrorCatch`.
   * @param onError The callback to call if the result is an error result.
   * @param errorResultFactory The error result factory to use if the error handler throws.
   * @returns a `ResultPromise` resolving to the mapped result.
   */
  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TOkValue, TErrorDetails | Awaited<TNextErrorDetails> | TErrorResultFactoryErrorDetails> {
    return AbstractResultLikePromise.fromPromise<TOkValue, TErrorDetails | Awaited<TNextErrorDetails> | TErrorResultFactoryErrorDetails>(this._inner.then(async (res) => {
      if (res.isOk) {
        return res as AbstractOkResult<TOkValue>;
      }
      try {
        const out = onError(res.errorDetails);
        const next = await Promise.resolve(out);
        return new AbstractErrorResult(next as Awaited<TNextErrorDetails>);
      } catch (err) {
        return errorResultFactory(err);
      }
    }));
  }

  /**
   * An async version of `andThenNoCatch`.
   * @param onOk The callback to call if the result is an ok result.
   * @returns a `ResultPromise` resolving to the next result.
   */
  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>
  ): AbstractResultLikePromise<TNextOkValue, TNextErrorDetails | TErrorDetails> {
    return AbstractResultLikePromise.fromPromise<TNextOkValue, TNextErrorDetails | TErrorDetails>(this._inner.then(async (res) => {
      if (res.isError) {
        return res as AbstractErrorResult<TErrorDetails>;
      }
      const out = onOk(res.value);
      if (ObjectUtils.isPromiseLike(out)) {
        return await out;
      }
      return out;
    }));
  }

  /**
   * An async version of `andThenCatchDefault`.
   * @param logProperties The log properties to use if the ok handler throws.
   * @param onOk The callback to call if the result is an ok result.
   * @returns a `ResultPromise` resolving to the next result.
   */
  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): AbstractResultLikePromise<TNextOkValue, TNextErrorDetails | TErrorDetails | TechnicalErrorResultDetails> {
    return AbstractResultLikePromise.fromPromise<TNextOkValue, TNextErrorDetails | TErrorDetails | TechnicalErrorResultDetails>(this._inner.then(async (res) => {
      if (res.isError) {
        return res as AbstractErrorResult<TErrorDetails>;
      }
      try {
        const out = onOk(res.value);
        if (ObjectUtils.isPromiseLike(out)) {
          return await out;
        }
        return out;
      } catch (err) {
        return Result.technicalError(logProperties, 'UNEXPECTED', err);
      }
    }));
  }

  /**
   * An async version of `andThenCatch`.
   * @param onOk The callback to call if the result is an ok result.
   * @param errorResultFactory The error result factory to use if the ok handler throws.
   * @returns a `ResultPromise` resolving to the next result.
   */
  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails | TErrorDetails> {
    return AbstractResultLikePromise.fromPromise<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails | TErrorDetails>(this._inner.then(async (res) => {
      if (res.isError) {
        return res as AbstractErrorResult<TErrorDetails>;
      }
      try {
        const out = onOk(res.value);
        if (ObjectUtils.isPromiseLike(out)) {
          return await out;
        }
        return out;
      } catch (err) {
        return errorResultFactory(err);
      }
    }));
  }

  /**
   * An async version of `orElseNoCatch`.
   * @param onError The callback to call if the result is an error result.
   * @returns a `ResultPromise` resolving to the next result.
   */
  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TNextErrorDetails> {
    return AbstractResultLikePromise.fromPromise<TOkValue | TNextOkValue, TNextErrorDetails>(this._inner.then(async (res) => {
      if (res.isOk) {
        return res as AbstractOkResult<TOkValue>;
      }
      const out = onError(res.errorDetails);
      if (ObjectUtils.isPromiseLike(out)) {
        return await out;
      }
      return out;
    }));
  }

  /**
   * An async version of `orElseCatchDefault`.
   * @param logProperties The log properties to use if the error handler throws.
   * @param onError The callback to call if the result is an error result.
   * @returns a `ResultPromise` resolving to the next result.
   */
  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    return AbstractResultLikePromise.fromPromise<TOkValue | TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails>(this._inner.then(async (res) => {
      if (res.isOk) {
        return res as AbstractOkResult<TOkValue>;
      }
      try {
        const out = onError(res.errorDetails);
        if (ObjectUtils.isPromiseLike(out)) {
          return await out;
        }
        return out;
      } catch (err) {
        return Result.technicalError(logProperties, 'UNEXPECTED', err);
      }
    }));
  }

  /**
   * An async version of `orElseCatch`.
   * @param onError The callback to call if the result is an error result.
   * @param errorResultFactory The error result factory to use if the error handler throws.
   * @returns a `ResultPromise` resolving to the next result.
   */
  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): AbstractResultLikePromise<TOkValue | TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    return AbstractResultLikePromise.fromPromise<TOkValue | TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails>(this._inner.then(async (res) => {
      if (res.isOk) {
        return res as AbstractOkResult<TOkValue>;
      }
      try {
        const out = onError(res.errorDetails);
        if (ObjectUtils.isPromiseLike(out)) {
          return await out;
        }
        return out;
      } catch (err) {
        return errorResultFactory(err);
      }
    }));
  }
}

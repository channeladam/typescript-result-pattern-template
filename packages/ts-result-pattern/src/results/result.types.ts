// Types
import type { ResultDiscriminantTags } from './result.values';
import type { MaybePromise, NotError } from '../objects/object.types';

// Results (type only to avoid circular dependencies)
import type { AbstractErrorResult } from './abstract-error-result';
import type { AbstractOkResult } from './abstract-ok-result';
import type { ResultLikePromise } from './result-like-promise';

// Error Result Details (type only to avoid circular dependencies)
import type { AbstractErrorResultDetails } from './abstract-error-result-details';

/**
 * Represents the properties of a log entry.
 */
export type LogPropertiesObject = object;

/**
 * A type that can be used to represent an error message or object.
 */
export type ErrorMessageOrObject = string | Error | NotError<Record<string, unknown>> | unknown | undefined;

/**
 * A factory function to create an `ErrorResult`.
 */
export type ErrorResultFactory<TErrorDetails extends AbstractErrorResultDetails> = (err: ErrorMessageOrObject) => AbstractErrorResult<TErrorDetails>;

/**
 * Type alias for an Ok result.
 */
type ResultOk<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never> = AbstractOkResult<TOkValue, TErrorDetails>;

/**
 * Type alias for an Error result.
 */
type ResultError<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never> = AbstractErrorResult<TErrorDetails, TOkValue>;

/**
 * The main `Result` type to return from your synchronous functions.
 * NOTE: the check on `never` unfortunately makes `ResultOk<number> | ResultError<BlahErrorDetails>`
 *       NOT assignable to `Result<number, BlahErrorDetails>`, but it does make it more correct.
 *       However, ResultLike helps with this. 
 */
export type Result<TOkValue, TErrorDetails extends AbstractErrorResultDetails> =
  [TOkValue] extends [never]
    ? ResultError<TErrorDetails, TOkValue>
    : [TErrorDetails] extends [never]
      ? ResultOk<TOkValue, TErrorDetails>
      : ResultOk<TOkValue, TErrorDetails> | ResultError<TErrorDetails, TOkValue>;

/**
 * Structural type for all synchronous Result types.
 * Any class with these properties and ResultOperations satisfies this type.
 * This enables both base library results and consumer-defined results to work together.
 * Uses a discriminated union pattern to enable proper type narrowing based on `isOk`/`isError`.
 */
export type ResultLike<TOkValue, TErrorDetails extends AbstractErrorResultDetails> =
  (
    | ({ readonly isOk: true; readonly isError: false; readonly value: TOkValue; readonly errorDetails?: undefined; } & OkResultOperations<TOkValue, TErrorDetails>)
    | ({ readonly isOk: false; readonly isError: true; readonly value?: undefined; readonly errorDetails: TErrorDetails; } & ErrorResultOperations<TOkValue, TErrorDetails>)
  );

/**
 * The primary discriminants of a Result.
 * Uses only public properties to support both library Results and consumer-defined Results.
 */
export type ResultPrimaryDiscriminants = {
  readonly isOk: boolean;
  readonly isError: boolean;
};

/**
 * Infers the OkValue type from a Result type.
 */
export type InferredOkValue<TResult> = TResult extends Result<infer TOkValue, never> ? TOkValue : never;

/**
 * Infers the ErrorDetails type from a Result type.
 */
export type InferredErrorDetails<TResult> = TResult extends Result<never, infer TErrorDetails extends AbstractErrorResultDetails> ? TErrorDetails : never;

/**
 * A type for all the Result discriminant tags.
 */
export type ResultDiscriminantTag = typeof ResultDiscriminantTags[keyof typeof ResultDiscriminantTags];

/**
 * The main `Result` type to return from your asynchronous functions.
 */
export type AsyncResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails> = Promise<Result<TOkValue, TErrorDetails>>;

/**
 * Infers the OkValue type from an `AsyncResult` type.
 */
export type InferredAsyncOkValue<TAsyncResult> = TAsyncResult extends AsyncResult<infer TOkValue, never> ? Awaited<TOkValue> : never;

/**
 * Infers the ErrorDetails type from an `AsyncResult` type.
 */
export type InferredAsyncErrorDetails<TAsyncResult> = TAsyncResult extends AsyncResult<never, infer TErrorDetails extends AbstractErrorResultDetails> ? Awaited<TErrorDetails> : never;

/**
 * A type for all the `AsyncResult` types.
 */
export type AsyncResultLike<TOkValue, TErrorDetails extends AbstractErrorResultDetails> = Promise<ResultLike<TOkValue, TErrorDetails>>;

/**
 * Match handler for an Ok `Result`.
 */
export type OkMatchHandler<TOkValue, TNextOkValue> =
{
  ok: (value: TOkValue) => TNextOkValue;
};

/**
 * Match handler for an Error `Result`.
 */
export type ErrorMatchHandler<TErrorDetails extends AbstractErrorResultDetails, TErrorReturn> =
{
  error: (error: TErrorDetails) => TErrorReturn;
};

/**
 * Match handlers for an `Result`.
 */
export type MatchHandlers<TOkValue, TErrorDetails extends AbstractErrorResultDetails, TNextOkValue, TErrorReturn> =
  OkMatchHandler<TOkValue, TNextOkValue> & ErrorMatchHandler<TErrorDetails, TErrorReturn>;

/**
 * Match handlers for a `Result` with a custom error result factory.
 */
export type MatchCatchHandlers<
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails,
  TNextOkValue,
  TNextErrorDetails extends AbstractErrorResultDetails,
  TOnErrorReturn
> =
  OkMatchHandler<TOkValue, TNextOkValue> & ErrorMatchHandler<TErrorDetails, TOnErrorReturn> &
{
  ok: (value: TOkValue) => TNextOkValue;
  okErrorResultFactory: ErrorResultFactory<TNextErrorDetails>;
  error: (error: TErrorDetails) => TOnErrorReturn;
};

/**
 * An interface for methods to operate on a `Result`.
 * 
 * Each function with overloads follows the same optimized order:
 *  1. Sync never: Matches functions that only throw.
 *  2. Async Promise<T>: General async case (must be after Sync never).
 *  3. Sync T: The "catch-all" for any other return value. 
 */
export interface ResultOperations<TOkValue, TErrorDetails extends AbstractErrorResultDetails> {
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
  toTuple(): [TOkValue | undefined, TErrorDetails | undefined];

  /**
   * @returns the unwrapped value if the result is an ok result, or null if the result is an error result.
   */
  valueOrNull(): TOkValue | null;

  /**
   * @returns the unwrapped value if the result is an ok result, or undefined if the result is an error result.
   */
  valueOrUndefined(): TOkValue | undefined;

  /**
   * @returns the unwrapped value if the result is an ok result, or the given default value if the result is an error result.
   * @param defaultValue The default value to return if the result is an error result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.valueOrDefault(0); // 42
   * ```
   */
  valueOrDefault<TDefault>(defaultValue: TDefault): TOkValue | TDefault;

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
  valueOrThrow(errorFactory: (errorDetails: TErrorDetails) => Error): TOkValue | never;

  /**
   * @returns the unwrapped value if the result is an ok result, or returns the value from the given function if the result is an error result.
   * @param fn The function to call if the result is an error result. 
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.valueOrElse(() => 0); // 42
   * ```
   */
  valueOrElse<TElseReturn>(onError: (errorDetails: TErrorDetails) => TElseReturn): TOkValue | TElseReturn;
  
  /**
   * @returns the unwrapped error details if the result is an error result, or null if the result is an ok result.
   */
  errorDetailsOrNull(): TErrorDetails | null;

  /**
   * @returns the unwrapped error details if the result is an error result, or undefined if the result is an ok result.
   */
  errorDetailsOrUndefined(): TErrorDetails | undefined;

  /**
   * @returns the unwrapped error details if the result is an error result, or the given default value if the result is an ok result.
   */
  errorDetailsOrDefault<TDefault>(defaultValue: TDefault): TErrorDetails | TDefault;

  /**
   * @returns the unwrapped error details if the result is an error result, or throws an error created by the given error factory if the result is an ok result.
   * @param errorFactory The error factory to create an error if the result is an ok result.
   * @throws {Error}
   */
  errorDetailsOrThrow(errorFactory: () => Error): TErrorDetails | never;

  /**
   * @returns the unwrapped error details if the result is an error result, or the result of the given function if the result is an ok result.
   * @param onOk The function to call if the result is an ok result.
   * @example
   * ```typescript
   * const okRes = Result.ok(42);
   * const v = okRes.errorDetailsOrElse(() => 0); // 42
   * ```
   */
  errorDetailsOrElse<TElseReturn>(onOk: () => TElseReturn): TErrorDetails | TElseReturn;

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
  ): Promise<void | TNextOkValue | TErrorReturn>;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn,
  ): Promise<void | TNextOkValue> | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn,
  ): TNextOkValue | TErrorReturn;

  foldNoCatch<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): MaybePromise<void | TNextOkValue | TErrorReturn>;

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
  ): Promise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn>;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails>> | TErrorReturn;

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

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => unknown): this | ResultLike<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: catch-enabled tap overloads include the catch error details because the callback can produce a new error result.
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

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is caught and a custom error result is returned.
   * NOTE: catch-enabled tap overloads include `TNextErrorDetails` because the callback can produce a new error result.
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

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   * If an error is thrown in the given function, it is caught, logged at the Error level using the given log properties, and the configured default catch ErrorResult is returned.
   * NOTE: catch-enabled tap overloads include the catch error details because the callback can produce a new error result.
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

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   * If an error is thrown in the given function, it is caught and a custom error result is returned.
   * NOTE: catch-enabled tap overloads include `TNextErrorDetails` because the callback can produce a new error result.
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
}

/**
 * Operation keys for tap-style fluent functions.
 */
export type ResultTapOperationNames =
  | 'tapNoCatch'
  | 'tapCatchDefault'
  | 'tapCatch'
  | 'tapErrorNoCatch'
  | 'tapErrorCatchDefault'
  | 'tapErrorCatch';

/**
 * Receiver-aware tap operation signatures for ok results.
 */
export interface OkResultTapOperations<TOkValue, TErrorDetails extends AbstractErrorResultDetails> {
  /**
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => unknown): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance, or a TechnicalErrorResult when onOk throws.
   */
  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  /**
   * @returns the original result instance, or a TechnicalErrorResult when onOk throws.
   */
  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => unknown
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  /**
   * @returns the original result instance, or a TechnicalErrorResult when onOk throws.
   */
  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  /**
   * @returns the original result instance, or a custom error result when onOk throws.
   */
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * @returns the original result instance, or a custom error result when onOk throws.
   */
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * @returns the original result instance, or a custom error result when onOk throws.
   */
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining.
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining.
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining.
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on ok receivers).
   */
  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on ok receivers).
   */
  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => unknown
  ): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on ok receivers).
   */
  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on ok receivers).
   */
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on ok receivers).
   */
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on ok receivers).
   */
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;
}

/**
 * Receiver-aware tap operation signatures for error results.
 */
export interface ErrorResultTapOperations<TOkValue, TErrorDetails extends AbstractErrorResultDetails> {
  /**
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => unknown): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on error receivers).
   */
  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => Promise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on error receivers).
   */
  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => unknown
  ): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on error receivers).
   */
  tapCatchDefault(
    logProperties: LogPropertiesObject,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on error receivers).
   */
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on error receivers).
   */
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining (no-op on error receivers).
   */
  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining.
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining.
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): this | ResultLike<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance for fluent chaining.
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | ResultLike<TOkValue, TErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails>;

  /**
   * @returns the original result instance, or a TechnicalErrorResult when onError throws.
   */
  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => Promise<unknown>
  ): ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  /**
   * @returns the original result instance, or a TechnicalErrorResult when onError throws.
   */
  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => unknown
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  /**
   * @returns the original result instance, or a TechnicalErrorResult when onError throws.
   */
  tapErrorCatchDefault(
    logProperties: LogPropertiesObject,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): this | ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails>;

  /**
   * @returns the original result instance, or a custom error result when onError throws.
   */
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * @returns the original result instance, or a custom error result when onError throws.
   */
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * @returns the original result instance, or a custom error result when onError throws.
   */
  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this | ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;
}

/**
 * All operations available on an ok result receiver.
 */
export type OkResultOperations<TOkValue, TErrorDetails extends AbstractErrorResultDetails> =
  Omit<ResultOperations<TOkValue, TErrorDetails>, ResultTapOperationNames> & OkResultTapOperations<TOkValue, TErrorDetails>;

/**
 * All operations available on an error result receiver.
 */
export type ErrorResultOperations<TOkValue, TErrorDetails extends AbstractErrorResultDetails> =
  Omit<ResultOperations<TOkValue, TErrorDetails>, ResultTapOperationNames> & ErrorResultTapOperations<TOkValue, TErrorDetails>;

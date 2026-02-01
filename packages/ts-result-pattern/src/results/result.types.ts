// Types
import type { CustomErrorResultDetailsDiscriminantTag } from './error-result-details.types';
import type { ResultDiscriminantTags } from './result.values';
import type { StandardLogPropertiesCore } from '../logging/logging.types';
import type { MaybePromise } from '../objects/object.types';

// Results (type only to avoid circular dependencies)
import type { ErrorResult } from './error-result';
import type { OkResult } from './ok-result';
import type { ResultLikePromise } from './result-like-promise';

// Error Result Details (type only to avoid circular dependencies)
import type { AbstractErrorResultDetails } from './error-result-details/abstract-error-result-details';
import type { AssertionFailedErrorResultDetails } from './error-result-details/assertion-failed-error-result-details';
import type { ShortCircuitedErrorResultDetails } from './error-result-details/short-circuited-error-result-details';
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';
import type { UserErrorResultDetails } from './error-result-details/user-error-result-details';

// Utilities
import { ResultFactory } from './result-factory';

/**
 * A union of all the custom ErrorResultDetails types.
 * Consumers can module-augment AllCustomErrorResultDetailsMap to add their own error detail types.
 */
export interface AllCustomErrorResultDetailsMap {
  // declare module augmentation to add: MyCustomError: MyCustomErrorResultDetails;
}

type AllCustomErrorResultDetailsBase = AllCustomErrorResultDetailsMap[keyof AllCustomErrorResultDetailsMap];

/**
 * A union of all the custom ErrorResultDetails types.
 */
export type AllCustomErrorResultDetails = AllCustomErrorResultDetailsBase extends never
  ? never
  : Extract<AllCustomErrorResultDetailsBase, AbstractErrorResultDetails> & {
      readonly discriminantTag: CustomErrorResultDetailsDiscriminantTag;
    };

/**
 * A union of all the ErrorResultDetails types.
 */
export type AllErrorResultDetails = AllStandardErrorResultDetails | AllCustomErrorResultDetails;

/**
 * A union of all the out of the box ErrorResultDetails types.
 */
type AllStandardErrorResultDetails =
  | AssertionFailedErrorResultDetails
  | ShortCircuitedErrorResultDetails
  | TechnicalErrorResultDetails
  | UserErrorResultDetails;

/**
 * A factory function to create an `ErrorResult`.
 */
export type ErrorResultFactory<TErrorDetails extends AbstractErrorResultDetails> = (err: unknown) => ErrorResult<TErrorDetails>;

/**
 * A namespace for Result types.
 */
export namespace Result {
  export type Ok<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never> = OkResult<TOkValue, TErrorDetails>;
  export type Error<TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TOkValue = never> = ErrorResult<TErrorDetails, TOkValue>; 
}

/**
 * The main `Result` type to return from your synchronous functions.
 * NOTE: the check on `never` unfortunately makes `Result.Ok<number> | Result.Error<BlahErrorDetails>`
 *       NOT assignable to `Result<number, BlahErrorDetails>`, but it does make it more correct.
 *       However, ResultLike helps with this. 
 */
export type Result<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails> =
  [TOkValue] extends [never]
    ? Result.Error<TErrorDetails, TOkValue>
    : [TErrorDetails] extends [never]
      ? Result.Ok<TOkValue, TErrorDetails>
      : Result.Ok<TOkValue, TErrorDetails> | Result.Error<TErrorDetails, TOkValue>;

/**
 * A type for all the synchronous `Result` types. 
 */
export type ResultLike<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails> =
    Result.Ok<TOkValue, TErrorDetails> | Result.Error<TErrorDetails, TOkValue>;

/**
 * Infers the OkValue type from a Result type.
 */
export type InferredOkValue<TResult> = TResult extends Result<infer TOkValue, never> ? TOkValue : never;

/**
 * Infers the ErrorDetails type from a Result type.
 */
export type InferredErrorDetails<TResult> = TResult extends Result<never, infer TErrorDetails extends AbstractErrorResultDetails> ? TErrorDetails : never;

/**
 * The main `Result` value that you will use - an shorter alias for the ResultFactory.
 */
export const Result = ResultFactory;

/**
 * A type for all the Result discriminant tags.
 */
export type ResultDiscriminantTag = typeof ResultDiscriminantTags[keyof typeof ResultDiscriminantTags];

/**
 * The main `Result` type to return from your asynchronous functions.
 */
export type AsyncResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails> = Promise<Result<TOkValue, TErrorDetails>>;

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
export type AsyncResultLike<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails> =
  Promise<ResultLike<TOkValue, TErrorDetails>>;

/**
 * Match handlers for all the error details classes.
 */
export interface StandardErrorDetailsMatchHandlers<TErrorDetails extends AbstractErrorResultDetails, TErrorReturn> {
  // apiError?: (error: Extract<TErrorDetails, ApiErrorResultDetails>) => TErrorReturn;
  assertionFailedError?: (error: Extract<TErrorDetails, AssertionFailedErrorResultDetails>) => TErrorReturn;
  technicalError?: (error: Extract<TErrorDetails, TechnicalErrorResultDetails>) => TErrorReturn;
  userError?: (error: Extract<TErrorDetails, UserErrorResultDetails>) => TErrorReturn;
  shortCircuitedError?: (error: Extract<TErrorDetails, ShortCircuitedErrorResultDetails>) => TErrorReturn;
};

/**
 * Match handlers for a `Result`.
 */
export type MatchHandlers<TOkValue, TErrorDetails extends AbstractErrorResultDetails, TNextOkValue, TErrorReturn> =
  StandardErrorDetailsMatchHandlers<TErrorDetails, TErrorReturn> & {
    ok: (value: TOkValue) => TNextOkValue;
    error: (error: TErrorDetails) => TErrorReturn;
  };

/**
 * Match handlers for a `Result` with a default error result factory.
 */
export type MatchCatchDefaultHandlers<TOkValue, TErrorDetails extends AbstractErrorResultDetails, TNextOkValue, TErrorReturn> =
  StandardErrorDetailsMatchHandlers<TErrorDetails, TErrorReturn> & {
    ok: (value: TOkValue) => TNextOkValue;
    error: (error: TErrorDetails) => TErrorReturn;
  };

/**
 * Match handlers for a `Result` with a custom error result factory.
 */
export type MatchCatchHandlers<
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails,
  TNextOkValue,
  TNextErrorDetails extends AbstractErrorResultDetails,
  TOnErrorReturn
> = StandardErrorDetailsMatchHandlers<TErrorDetails, TOnErrorReturn> & {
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
export interface ResultOperations<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails> {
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
  ): void | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => Promise<TErrorReturn>
  ): Promise<void | TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn>;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onError: (error: TErrorDetails) => TErrorReturn
  ): Promise<void | TNextOkValue | ErrorResult<TechnicalErrorResultDetails>> | TErrorReturn;

  foldCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => TNextOkValue,
    onError: (error: TErrorDetails) => TErrorReturn
  ): TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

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
  ): void | ErrorResult<TNextErrorDetails> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => Promise<TOnErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => Promise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails>> | TOnErrorReturn;

  foldCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => TNextOkValue,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => TOnErrorReturn
  ): TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn;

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
  ): void | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, Promise<TErrorReturn>>,
  ): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn>;

  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TErrorReturn>,
  ): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails>> | TErrorReturn;

  matchCatchDefault<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, TNextOkValue, TErrorReturn>,
  ): TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn;

  /**
   * A named-parameter alternative to `foldCatch`.
   * @param handlers.ok The callback to call if the result is an ok result.
   *                    If the callback throws an error, it is caught and the value returned from handlers.okErrorResultFactory is returned.
   * @param handlers.okErrorResultFactory The error result factory to create an error result if the handlers.ok callback throws an error.
   * @param handlers.error The callback to call if the result is an error result and a more specific error handler is not provided.
   */
  matchCatch<TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, never, TNextErrorDetails, TOnErrorReturn>
  ): void | ErrorResult<TNextErrorDetails> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TNextErrorDetails, Promise<TOnErrorReturn>>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn>;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, Promise<TNextOkValue>, TNextErrorDetails, TOnErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails>> | TOnErrorReturn;

  matchCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, TNextOkValue, TNextErrorDetails, TOnErrorReturn>
  ): TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn;

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the value.
   * If this is an error result, this is a no-op.
   * If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @returns the original result instance (for fluent chaining).
   */
  tapNoCatch(onOk: (value: TOkValue) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  tapNoCatch(onOk: (value: TOkValue) => unknown): this;  

  tapNoCatch(onOk: (value: TOkValue) => MaybePromise<unknown>): this | ResultLikePromise<TOkValue, TErrorDetails>;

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
  ): ResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails>;

  tapCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => unknown
  ): this;

  tapCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | TechnicalErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails>;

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
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this;

  tapCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   * If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   *
   * @param onError The callback to call if the result is an error result.
   * @returns the original result instance (for fluent chaining).
   */
  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => Promise<unknown>): ResultLikePromise<TOkValue, TErrorDetails>;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => unknown): this;

  tapErrorNoCatch(onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>): this | ResultLikePromise<TOkValue, TErrorDetails>;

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
  ): ResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails>;

  tapErrorCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => unknown
  ): this;

  tapErrorCatchDefault(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
  ): ResultLike<TOkValue, TErrorDetails | TechnicalErrorResultDetails> | ResultLikePromise<TOkValue, TErrorDetails | TechnicalErrorResultDetails>;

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
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => unknown,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): this;

  tapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails> | ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * Map to transform the ok value of the result, leaving errors unchanged.
   * NOTE: In an ok result, the implementation always calls the given function.
   *       If an error is thrown in the given function, it is NOT caught, so it will be propagated.
   * NOTE: In an error result, the implementation always retypes the Result to a different ok value type.
   */
  mapNoCatch(onOk: (value: TOkValue) => never): ResultLike<void, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => Promise<TNextOkValue>): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails>;

  mapNoCatch<TNextOkValue>(onOk: (value: TOkValue) => TNextOkValue): ResultLike<TNextOkValue, TErrorDetails>;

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
  ): ResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails>;

  mapCatchDefault<TNextOkValue>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => TNextOkValue
  ): ResultLike<TNextOkValue, TErrorDetails | TechnicalErrorResultDetails>;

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
  ): ResultLikePromise<Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails>;

  mapCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => TNextOkValue,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TNextErrorDetails | TErrorDetails>;

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * NOTE: In an ok result, the implementation simply retypes the current ok result instance to a different error type.
   */
  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails>;

  mapErrorNoCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails>;

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught, logged at the Error level using the given log properties, and a TechnicalErrorResult is returned.
   */
  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  /**
   * Map to transform an error result to a different error details type, leaving successes unchanged.
   * If the mapper throws, it is caught and the value from the given error result factory is returned.
   */
  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Promise<TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLikePromise<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  mapErrorCatch<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => TNextErrorDetails,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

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
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails>;

  andThenNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Result<TNextOkValue, TNextErrorDetails>
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails>;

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
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => Result<TNextOkValue, TErrorDetails | TNextErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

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
  ): ResultLikePromise<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

  andThenCatch<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => Result<TNextOkValue, TNextOkErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TNextOkValue, TErrorDetails | TNextOkErrorDetails | TErrorResultFactoryErrorDetails>;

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
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

  orElseNoCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails>;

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
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

  orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TechnicalErrorResultDetails>;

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
  ): ResultLikePromise<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;

  orElseCatch<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => Result<TNextOkValue, TNextErrorDetails>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultLike<TOkValue | TNextOkValue, TErrorDetails | TNextErrorDetails | TErrorResultFactoryErrorDetails>;
}
import type { AbstractErrorResultDetails } from './error-result-details/abstract-error-result-details';
import type { AllErrorResultDetails, ResultPromiseFluentOperations, ErrorResultFactory, Result, MatchHandlers, MatchCatchDefaultHandlers, MatchCatchHandlers } from './result.types';
import type { ErrorResult } from './error-result';
import type { MaybePromise } from '../objects/object.types';
import type { OkResult } from './ok-result';
import type { StandardLogPropertiesCore } from '../logging/logging.types';
import type { TechnicalErrorResultDetails } from './error-result-details/technical-error-result-details';

/**
 * A `Promise` subclass that resolves to a `Result<TOkValue, TErrorDetails>`.
 *
 * This exists to support *fluent async chaining* of Result operations.
 */
export class ResultPromise<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>
  extends Promise<Result<TOkValue, TErrorDetails> | OkResult<TOkValue> | ErrorResult<TErrorDetails>>
  implements ResultPromiseFluentOperations<TOkValue, TErrorDetails> {

  /**
   * Creates a new `ResultPromise`.
   */
  constructor(
    executor: (
      resolve: (value: Result<TOkValue, TErrorDetails> | OkResult<TOkValue> | ErrorResult<TErrorDetails> | PromiseLike<Result<TOkValue, TErrorDetails> | OkResult<TOkValue> | ErrorResult<TErrorDetails>>) => void,
      reject: (reason?: unknown) => void,
    ) => void,
  ) {
    super(executor);
    Object.setPrototypeOf(this, ResultPromise.prototype);
  }

  /**
   * Wraps an existing `Promise<Result<...>>` in a `ResultPromise`.
   */
  static fromPromise<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    promise: Promise<Result<TOkValue, TErrorDetails> | OkResult<TOkValue> | ErrorResult<TErrorDetails>>
  ): ResultPromise<TOkValue, TErrorDetails> {
    return new ResultPromise((resolve, reject) => {
      promise.then(resolve, reject);
    });
  }

  /**
   * Wraps an existing `Result<...>` in a `ResultPromise`.
   */
  static fromResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    result: Result<TOkValue, TErrorDetails> | OkResult<TOkValue> | ErrorResult<TErrorDetails>
  ): ResultPromise<TOkValue, TErrorDetails> {
    return new ResultPromise((resolve, _reject) => {
      resolve(result);
    });
  }

  /**
   * An async version of `foldNoCatch`.
   *
   * NOTE: This returns a plain `Promise` (not a `ResultPromise`) because `fold` unwraps the `Result`.
   */
  async foldNoCatchAsync<TNextOkValue, TErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>,
  ): Promise<TNextOkValue | TErrorReturn> {
    const res = await this;
    return await res.foldNoCatchAsync(onOk, onError);
  }

  /**
   * An async version of `foldCatchDefault`.
   *
   * NOTE: This returns a plain `Promise` (not a `ResultPromise`) because `fold` unwraps the `Result`.
   */
  async foldCatchDefaultAsync<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    const res = await this;
    return await res.foldCatchDefaultAsync(logProperties, onOk, onError);
  }

  /**
   * An async version of `foldCatch`.
   *
   * NOTE: This returns a plain `Promise` (not a `ResultPromise`) because `fold` unwraps the `Result`.
   */
  async foldCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    onOkErrorResultFactory: ErrorResultFactory<TNextErrorDetails>,
    onError: (error: TErrorDetails) => MaybePromise<TOnErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    const res = await this;
    return await res.foldCatchAsync(onOk, onOkErrorResultFactory, onError);
  }

  /**
   * An async version of `matchNoCatch`.
   *
   * NOTE: This returns a plain `Promise` (not a `ResultPromise`) because `match` unwraps the `Result`.
   */
  async matchNoCatchAsync<TNextOkValue, TErrorReturn>(
    handlers: MatchHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, TErrorReturn>
  ): Promise<TNextOkValue | TErrorReturn> {
    const res = await this;
    return await res.matchNoCatchAsync(handlers);
  }

  /**
   * An async version of `matchCatchDefault`.
   *
   * NOTE: This returns a plain `Promise` (not a `ResultPromise`) because `match` unwraps the `Result`.
   */
  async matchCatchDefaultAsync<TNextOkValue, TErrorReturn>(
    logProperties: StandardLogPropertiesCore,
    handlers: MatchCatchDefaultHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, TErrorReturn>,
  ): Promise<TNextOkValue | ErrorResult<TechnicalErrorResultDetails> | TErrorReturn> {
    const res = await this;
    return await res.matchCatchDefaultAsync(logProperties, handlers);
  }

  /**
   * An async version of `matchCatch`.
   *
   * NOTE: This returns a plain `Promise` (not a `ResultPromise`) because `match` unwraps the `Result`.
   */
  async matchCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails, TOnErrorReturn>(
    handlers: MatchCatchHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, TNextErrorDetails, TOnErrorReturn>
  ): Promise<TNextOkValue | ErrorResult<TNextErrorDetails> | TOnErrorReturn> {
    const res = await this;
    return await res.matchCatchAsync(handlers);
  }

  /**
   * Runs a side-effect on the ok value if this is an ok result, without transforming the ok value.
   * If this is an error result, this is a no-op.
   *
   * @param onOk The callback to call if the result is an ok result.
   * @returns a `ResultPromise` resolving to the original result instance (for fluent chaining).
   */
  tapAsync(onOk: (value: TOkValue) => MaybePromise<void>): ResultPromise<TOkValue, TErrorDetails> {
    return ResultPromise.fromPromise(this.then(async (res) => {
      await res.tapAsync(onOk);
      return res;
    }));
  }

  /**
   * Runs a side-effect on the error details if this is an error result, without transforming the error.
   * If this is an ok result, this is a no-op.
   *
   * @param onError The callback to call if the result is an error result.
   * @returns a `ResultPromise` resolving to the original result instance (for fluent chaining).
   */
  tapErrorAsync(onError: (errorDetails: TErrorDetails) => MaybePromise<void>): ResultPromise<TOkValue, TErrorDetails> {
    return ResultPromise.fromPromise(this.then(async (res) => {
      await res.tapErrorAsync(onError);
      return res;
    }));
  }

  /**
   * Chains an async transformation of the ok value.
   */
  mapNoCatchAsync<TNextOkValue>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): ResultPromise<Awaited<TNextOkValue>, TErrorDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.mapNoCatchAsync(onOk)));
  }

  /**
   * An async version of `mapCatchDefault`.
   */
  mapCatchDefaultAsync<TNextOkValue>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
  ): ResultPromise<Awaited<TNextOkValue>, TErrorDetails | TechnicalErrorResultDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.mapCatchDefaultAsync(logProperties, onOk)));
  }

  /**
   * An async version of `mapCatch`.
   */
  mapCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
    errorResultFactory: ErrorResultFactory<TNextErrorDetails>,
  ): ResultPromise<Awaited<TNextOkValue>, TNextErrorDetails | TErrorDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.mapCatchAsync(onOk, errorResultFactory)));
  }

  /**
   * An async version of `mapError`.
   */
  mapErrorAsync<TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
  ): ResultPromise<TOkValue, TNextErrorDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.mapErrorAsync(onError)));
  }

  /**
   * Chains an async operation that returns a `Result`.
   */
  andThenNoCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>
  ): ResultPromise<TNextOkValue, TNextErrorDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.andThenNoCatchAsync(onOk)));
  }

  /**
   * An async version of `andThenCatchDefault`.
   */
  andThenCatchDefaultAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.andThenCatchDefaultAsync(logProperties, onOk)));
  }

  /**
   * An async version of `andThenCatch`.
   */
  andThenCatchAsync<TNextOkValue, TNextOkErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextOkErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultPromise<TNextOkValue, TNextOkErrorDetails | TErrorResultFactoryErrorDetails | TErrorDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.andThenCatchAsync(onOk, errorResultFactory)));
  }

  /**
   * An async version of `orElseNoCatch`.
   */
  orElseNoCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TOkValue | TNextOkValue, TNextErrorDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.orElseNoCatchAsync(onError)));
  }

  /**
   * An async version of `orElseCatchDefault`.
   */
  orElseCatchDefaultAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    logProperties: StandardLogPropertiesCore,
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
  ): ResultPromise<TOkValue | TNextOkValue, TNextErrorDetails | TechnicalErrorResultDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.orElseCatchDefaultAsync(logProperties, onError)));
  }

  /**
   * An async version of `orElseCatch`.
   */
  orElseCatchAsync<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails, TErrorResultFactoryErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
    errorResultFactory: ErrorResultFactory<TErrorResultFactoryErrorDetails>,
  ): ResultPromise<TOkValue | TNextOkValue, TNextErrorDetails | TErrorResultFactoryErrorDetails> {
    return ResultPromise.fromPromise(this.then((res) => res.orElseCatchAsync(onError, errorResultFactory)));
  }
}

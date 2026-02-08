import type { AbstractErrorResultDetails } from './abstract-error-result-details';
import type { AsyncResult, AsyncResultLike, ErrorResultFactory, InferredAsyncErrorDetails, InferredAsyncOkValue, InferredErrorDetails, InferredOkValue, LogPropertiesObject, ResultLike } from './result.types';
import type { AnyAsyncFunction, AnyFunction, MaybePromise } from 'src/objects/object.types';
import type { Result } from './result.types';

// Results
import { AbstractErrorResult } from './abstract-error-result';
import { AbstractOkResult } from './abstract-ok-result';

// Config
import { type CatchDefaultHandler } from 'src/config/result-pattern-config.types';
import { ResultPatternConfig } from 'src/config/result-pattern-config';

// Utilities
import { ObjectUtils } from 'src/objects/object.utilities';
import { ResultUtils } from './result.utilities';

// const classContext = 'ResultFactory';

/**
 * Factory functions to create instances of Result Pattern Results.
 */
export abstract class ResultFactory {
  private static _OK_UNDEFINED_SINGLETON: Readonly<AbstractOkResult<void>> | undefined;

  private static _createOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never>(
    value: TOkValue
  ): AbstractOkResult<TOkValue, TErrorDetails> {
    const { okResultCtor } = ResultPatternConfig.getResultConstructors();
    return new okResultCtor(value);
  }

  private static get _okUndefinedSingleton(): Readonly<AbstractOkResult<void>> {
    if (!this._OK_UNDEFINED_SINGLETON) {
      this._OK_UNDEFINED_SINGLETON = Object.freeze(this._createOkResult<void>(undefined));
    }

    return this._OK_UNDEFINED_SINGLETON;
  }

  /**
   * Creates a Result Pattern `Result` from the given error object (and logs at the Error level).
   */
  private static _createErrorResultFromErrorResultDetails(logProperties: LogPropertiesObject, err: unknown): ResultLike<never, AbstractErrorResultDetails> {
    const catchDefaultHandler: CatchDefaultHandler = ResultPatternConfig.getCatchDefaultHandler();
    return catchDefaultHandler({ logProperties, error: err });
  }

  /**
   * Creates a Result Pattern OkResult (does not log).
   */
  static ok(): AbstractOkResult<void>;
  static ok<TOkValue>(okValue: TOkValue): AbstractOkResult<TOkValue>;
  static ok<TOkValue>(okValue?: TOkValue): AbstractOkResult<TOkValue> | Readonly<AbstractOkResult<void>> {
    if (arguments.length === 0) {
      return this._okUndefinedSingleton;
    }

    if (okValue === undefined) {
      return this._okUndefinedSingleton;
    }

    return this._createOkResult<TOkValue>(okValue);
  }

  /**
   * Combines multiple `Result`s into a single `Result`. Also known as "sequence".
   * Converts an iterable of `Result<TOkValue, TErrorDetails>` into a single `Result<TOkValue[], TErrorDetails>`.
   *
   * If every input result is ok, returns an ok result containing an array of all ok values.
   * If any input result is an error, returns the first error result (short-circuits).
   *
   * NOTE: The input is an `Iterable`, so this works with generators and will not iterate past the first error.
   */
  static all<TResult extends Result<any, AbstractErrorResultDetails>>(
    results: Iterable<TResult>
  ): ResultLike<InferredOkValue<TResult>[], InferredErrorDetails<TResult>>;

  /**
   * An async version of `all`.
   *
   * Combines multiple `AsyncResult`s into a single `AsyncResult`. Also known as "sequence".
   * Converts an iterable of `AsyncResult<TOkValue, TErrorDetails>` into a single `AsyncResult<TOkValue[], TErrorDetails>`.
   *
   * If every input result is ok, returns an ok result containing an array of all ok values.
   * If any input result is an error, returns the first error result (short-circuits).
   *
   * NOTE: The input is an `Iterable`, so this works with generators and will not iterate past the first error.
   */
  static all<TAsyncResult extends AsyncResult<any, AbstractErrorResultDetails>>(
    results: Iterable<TAsyncResult>
  ): AsyncResultLike<InferredAsyncOkValue<TAsyncResult>[], InferredAsyncErrorDetails<TAsyncResult>>;

  /** */
  static all<TResult extends MaybePromise<Result<any, AbstractErrorResultDetails>>>(results: Iterable<TResult>):
      | ResultLike<InferredOkValue<TResult>[], InferredErrorDetails<TResult>>
      | AsyncResultLike<InferredAsyncOkValue<TResult>[], InferredAsyncErrorDetails<TResult>> {

    type TInferredOkValue = InferredOkValue<TResult>;
    type TInferredErrorDetails = InferredErrorDetails<TResult>;
    type TInferredAsyncOkValue = InferredAsyncOkValue<TResult>;
    type TInferredAsyncErrorDetails = InferredAsyncErrorDetails<TResult>;

    const iterator = results[Symbol.iterator]();

    const first = iterator.next();
    if (first.done) {
      return this.ok([]);
    }
 
    const firstValue = first.value;

    // Test the first value to determine if the we are in sync or async mode.
    if (ResultUtils.isAsyncResult(firstValue)) {
      // Async path
      return new Promise<Result<TInferredAsyncOkValue[], TInferredAsyncErrorDetails>>(async (resolve) => {
        const okValues: TInferredAsyncOkValue[] = [];

        // Process the first value - which we know is an AsyncResult.
        const firstValueAsInferred = firstValue as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>;
        const firstResolved = await firstValueAsInferred;
        if (firstResolved.isError) {
          resolve(firstResolved);
          return;
        }
        okValues.push(firstResolved.value);

        // Process the rest of the values - which all should be AsyncResult.
        for (let next = iterator.next(); !next.done; next = iterator.next()) {
          const nextValueAsInferred = next.value as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>;
          const resolved = await nextValueAsInferred;
          if (resolved.isError) {
            resolve(resolved);
            return;
          }
          okValues.push(resolved.value);
        }

        resolve(this.ok(okValues));
      });
    }

    // Sync path from here on.
    const firstValueAsResult = firstValue as AbstractOkResult<TInferredOkValue> | AbstractErrorResult<TInferredErrorDetails>;
    if (firstValueAsResult.isError) {
      return firstValueAsResult;
    }

    const okValues: TInferredOkValue[] = [];
    okValues.push(firstValueAsResult.value);
    
    for (let next = iterator.next(); !next.done; next = iterator.next()) {
      // NOTE: We know this is a Result because we are in the sync path.
      const result = next.value as AbstractOkResult<TInferredOkValue> | AbstractErrorResult<TInferredErrorDetails>;
      if (result.isError) {
        return result;
      }
      okValues.push(result.value);
    }
    return this.ok(okValues);
  }

  /**
   * Partitions an array of results into ok values and error details.
   *
   * @returns an object with `ok` and `errors` arrays.
   *          Ordering is preserved within each partition.
   *
   * @example
   * ```typescript
   * const results = [Result.ok(1), Result.userError({ context }, 'UE', 'nope'), Result.ok(2)];
   * const { ok, errors } = Result.partition(results);
   * // ok === [1, 2]
   * // errors === [UserErrorResultDetails]
   * ```
   */
  static partition<TResult extends Result<any, AbstractErrorResultDetails>>(
    results: Iterable<TResult>
  ): {
    values: Array<InferredOkValue<TResult>>;
    errors: Array<InferredErrorDetails<TResult>>;
  };

  /**
   * An async version of `partition`.
   *
   * Partitions an array of async results into ok values and error details.
   *
   * @returns an object with `values` and `errors` arrays.
   *          Ordering is preserved within each partition.
   */
  static partition<TAsyncResult extends AsyncResult<any, AbstractErrorResultDetails>>(
    results: Iterable<TAsyncResult>,
  ): Promise<{
    values: Array<InferredAsyncOkValue<TAsyncResult>>;
    errors: Array<InferredAsyncErrorDetails<TAsyncResult>>;
  }>;

  /** */
  static partition<TResult extends MaybePromise<Result<any, AbstractErrorResultDetails>>>(results: Iterable<TResult>):
    | {
        values: Array<InferredOkValue<TResult>>;
        errors: Array<InferredErrorDetails<TResult>>;
      }
    | Promise<{
        values: Array<InferredAsyncOkValue<TResult>>;
        errors: Array<InferredAsyncErrorDetails<TResult>>;
      }> {
    const iterator = results[Symbol.iterator]();

    const first = iterator.next();
    if (first.done) {
      return { values: [], errors: [] };
    }

    type TInferredOkValue = InferredOkValue<TResult>;
    type TInferredErrorDetails = InferredErrorDetails<TResult>;
    type TInferredAsyncOkValue = InferredAsyncOkValue<TResult>;
    type TInferredAsyncErrorDetails = InferredAsyncErrorDetails<TResult>;

    const firstValue = first.value;

    // Test the first value to determine if the we are in sync or async mode.
    if (ResultUtils.isAsyncResult(firstValue)) {
      // Async path
      return new Promise<{values: Array<InferredAsyncOkValue<TResult>>; errors: Array<InferredAsyncErrorDetails<TResult>>;}>(async (resolve) => {
        const values: TInferredAsyncOkValue[] = [];
        const errors: TInferredAsyncErrorDetails[] = [];

        // Process the first value - which we know is an AsyncResult.
        const firstValueAsInferred = firstValue as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>;
        const firstResolved = await firstValueAsInferred;
        if (firstResolved.isOk) {
          values.push(firstResolved.value);
        } else {
          errors.push(firstResolved.errorDetails);
        }

        // Process the rest of the values - which all should be AsyncResult.
        for (let next = iterator.next(); !next.done; next = iterator.next()) {
          const nextValueAsInferred = next.value as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>;
          const resolved = await nextValueAsInferred;
          if (resolved.isOk) {
            values.push(resolved.value);
          } else {
            errors.push(resolved.errorDetails);
          }
        }

        resolve({ values, errors });
      });
    }

    // Sync path from here on.
    const values: TInferredOkValue[] = [];
    const errors: TInferredErrorDetails[] = [];

    const firstValueAsResult = firstValue as AbstractOkResult<TInferredOkValue> | AbstractErrorResult<TInferredErrorDetails>;
    if (firstValueAsResult.isOk) {
      values.push(firstValueAsResult.value);
    } else {
      errors.push(firstValueAsResult.errorDetails);
    }

    for (let next = iterator.next(); !next.done; next = iterator.next()) {
      // NOTE: We know this is a Result because we are in the sync path.
      const result = next.value as AbstractOkResult<TInferredOkValue> | AbstractErrorResult<TInferredErrorDetails>;
      if (result.isOk) {
        values.push(result.value);
      } else {
        errors.push(result.errorDetails);
      }
    }
    return { values, errors };
  }


  /**
   * Creates a Result Pattern `Result` from executing the given asynchronous function.
   * If the function throws an error, it is caught, logged (at the Error level) and returned as an ErrorResult with the default error result details.
   */
  static tryCatchDefault<TOkValue>( 
    logProperties: LogPropertiesObject,
    fn: () => Promise<TOkValue>
  ): AsyncResultLike<TOkValue, AbstractErrorResultDetails>;

  static tryCatchDefault<TOkValue>( 
    logProperties: LogPropertiesObject,
    fn: () => TOkValue
  ): ResultLike<TOkValue, AbstractErrorResultDetails>;

  /** */
  static tryCatchDefault<TOkValue>( 
    logProperties: LogPropertiesObject,
    fn: () => MaybePromise<TOkValue>
  ):
      | ResultLike<TOkValue, AbstractErrorResultDetails>
      | AsyncResultLike<TOkValue, AbstractErrorResultDetails> {
    try {
      const out = fn();
      if (ObjectUtils.isPromiseLike(out)) {
        return (Promise.resolve(out)
          .then((value) => ResultFactory.ok(value))
          .catch((err: unknown) => this._createErrorResultFromErrorResultDetails(logProperties, err))
        ) as AsyncResult<TOkValue, AbstractErrorResultDetails>;
      }
      return ResultFactory.ok(out);
    } catch (err: unknown) {
      return this._createErrorResultFromErrorResultDetails(logProperties, err);
    }
  }

  /**
   * Creates a Result Pattern `Result` from executing the given asynchronous function.
   * If the function throws an error, it is caught and the given error result factory is called.
   */
  static tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>( 
    fn: () => Promise<TOkValue>,
    errorResultFactory: ErrorResultFactory<TErrorDetails>,
  ): AsyncResultLike<TOkValue, TErrorDetails>;

  /**
   * Creates a Result Pattern `Result` from executing the given synchronous function.
   * If the function throws an error, it is caught and the given error result factory is called.
   */
  static tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>( 
    fn: () => TOkValue,
    errorResultFactory: ErrorResultFactory<TErrorDetails>,
  ): ResultLike<TOkValue, TErrorDetails>;

  /** */
  static tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>( 
    fn: () => MaybePromise<TOkValue>,
    errorResultFactory: ErrorResultFactory<TErrorDetails>,
  ): 
      | ResultLike<TOkValue, TErrorDetails>
      | AsyncResultLike<TOkValue, TErrorDetails> {
    try {
      const out = fn();
      if (ObjectUtils.isPromiseLike(out)) {
        return (Promise.resolve(out)
          .then((value) => ResultFactory.ok(value))
          .catch((err: unknown) => errorResultFactory(err))
        ) as AsyncResult<TOkValue, TErrorDetails>;
      }
      return ResultFactory.ok(out);
    } catch (err: unknown) {
      return errorResultFactory(err);
    }
  }

  /** */
  static wrapDefault<TFunction extends AnyAsyncFunction>(
    logProperties: LogPropertiesObject,
    fn: TFunction
  ): (...args: Parameters<TFunction>) => AsyncResultLike<Awaited<ReturnType<TFunction>>, AbstractErrorResultDetails>;

  /**
   * @returns a function that wraps the given function in a try-catch block. If the function throws an error, it is caught, logged at the Error level and the default error result factory is called.
   * 
   * @param logProperties the log properties to use when logging the error
   * @param fn the function to wrap 
   */
  static wrapDefault<TFunction extends AnyFunction>(
    logProperties: LogPropertiesObject,
    fn: TFunction
  ): (...args: Parameters<TFunction>) => ResultLike<ReturnType<TFunction>, AbstractErrorResultDetails>;

  /** */
  static wrapDefault<TFunction extends AnyFunction>(
    logProperties: LogPropertiesObject,
    fn: AnyFunction | AnyAsyncFunction
  ): (...args: any[]) => 
      | ResultLike<ReturnType<TFunction>, AbstractErrorResultDetails>
      | AsyncResultLike<Awaited<ReturnType<TFunction>>, AbstractErrorResultDetails> {
    return function wrapped(...args: Parameters<TFunction>) {
      return ResultFactory.tryCatchDefault(logProperties, () => fn(...args));
    };
  }

  /** */
  static wrap<TFunction extends AnyAsyncFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: TFunction,
    errorResultFactory: ErrorResultFactory<TErrorDetails>,
  ): (...args: Parameters<TFunction>) => AsyncResultLike<Awaited<ReturnType<TFunction>>, TErrorDetails>;

  /**
   * @returns a function that wraps the given function in a try-catch block. If the function throws an error, it is caught and the given error result factory is called.
   * It is the responsibility of the errorResultFactory to log the error appropriately.
   * 
   * @param fn the function to wrap 
   * @param errorResultFactory optional error result factory to use when the function throws an error
   * @param errorCode 
   * @param assertionFailedErrorMessage 
   * @param optionalParams 
   * @returns 
   */
  static wrap<TFunction extends AnyFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: TFunction,
    errorResultFactory: ErrorResultFactory<TErrorDetails>,
  ): (...args: Parameters<TFunction>) => ResultLike<ReturnType<TFunction>, TErrorDetails>;

  /** */
  static wrap<TFunction extends AnyFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: AnyFunction | AnyAsyncFunction,
    errorResultFactory: ErrorResultFactory<TErrorDetails>,
  ): (...args: any[]) => 
      | ResultLike<ReturnType<TFunction>, TErrorDetails>
      | AsyncResultLike<Awaited<ReturnType<TFunction>>, TErrorDetails> {
    return function wrapped(...args: Parameters<TFunction>) {
      return ResultFactory.tryCatch(() => fn(...args), errorResultFactory);
    };
  }
}

// Types 
import type { AnyAsyncFunction, AnyFunction, MaybePromise } from '../objects/object.types';
import type { CustomOkResultConstructor, CustomErrorResultConstructor, DefineResultFactoryOptions, FactoryAsyncResultLike, FactoryErrorResult, FactoryOkResult, FactoryResultLike } from './defined-result-factory.types';
import type { AsyncResult, ErrorMessageOrObject, InferredAsyncErrorDetails, InferredAsyncOkValue, InferredErrorDetails, InferredOkValue, LogPropertiesObject, ResultLike } from './result.types';
import type { ResultConstructors } from '../config/result-pattern-config.types';

// Config
import { ResultPatternConfig } from '../config/result-pattern-config';

// Error Result Details
import type { AbstractErrorResultDetails } from './abstract-error-result-details';
import type { AbstractOkResult } from './abstract-ok-result';

// Utilities
import { ObjectUtils } from '../objects/object.utilities';

/**
 * Base class for consumer-focused result factories with strong typing for custom Ok/Error result classes.
 *
 * This class configures the underlying runtime constructors and composes existing `ResultFactory`
 * internals so consumers only implement a minimal custom contract.
 */
export class FactoryResultFactory<
  TOkResultCtor extends CustomOkResultConstructor,
  TErrorResultCtor extends CustomErrorResultConstructor,
  TDefaultErrorDetails extends AbstractErrorResultDetails
> {
  private static _OK_UNDEFINED_SINGLETON: Readonly<AbstractOkResult<void>> | undefined;

  /** */
  private static _createOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never>(
    value: TOkValue
  ): AbstractOkResult<TOkValue, TErrorDetails> {
    const { okResultCtor } = ResultPatternConfig.getResultConstructors();
    return new okResultCtor(value) as unknown as AbstractOkResult<TOkValue, TErrorDetails>;
  }

  /** */
  private static get _okUndefinedSingleton(): Readonly<AbstractOkResult<void>> {
    if (!this._OK_UNDEFINED_SINGLETON) {
      this._OK_UNDEFINED_SINGLETON = Object.freeze(this._createOkResult<void>(undefined));
    }

    return this._OK_UNDEFINED_SINGLETON;
  }

  /** */
  private _createOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never>(
    value: TOkValue
  ): FactoryOkResult<TOkResultCtor, TOkValue, TErrorDetails> {
    const { okResultCtor } = ResultPatternConfig.getResultConstructors();
    return new okResultCtor(value) as unknown as FactoryOkResult<TOkResultCtor, TOkValue, TErrorDetails>;
  }

  /** */
  private get _okUndefinedSingleton(): Readonly<FactoryOkResult<TOkResultCtor, void, never>> {
    return FactoryResultFactory._okUndefinedSingleton as unknown as Readonly<FactoryOkResult<TOkResultCtor, void, never>>;
  }

  /**
   * Configures the underlying runtime constructors.
   */
  constructor(
    protected readonly options: DefineResultFactoryOptions<TOkResultCtor, TErrorResultCtor, TDefaultErrorDetails>
  ) {
    ResultPatternConfig.setResultConstructors({
      okResultCtor: options.okResultCtor as unknown as ResultConstructors['okResultCtor'],
      errorResultCtor: options.errorResultCtor as unknown as ResultConstructors['errorResultCtor'],
    });
  }

  /**
   * Creates a Result Pattern OkResult (does not log).
   */
  ok(): FactoryOkResult<TOkResultCtor, void, never>;
  ok<TOkValue>(okValue: TOkValue): FactoryOkResult<TOkResultCtor, TOkValue, never>;
  ok<TOkValue>(okValue?: TOkValue) {
    if (arguments.length === 0) {
      return this._okUndefinedSingleton;
    }

    if (okValue === undefined) {
      return this._okUndefinedSingleton;
    }

    return this._createOkResult(okValue as TOkValue);
  }

  /**
   * Combines multiple results into a single result containing an array of values.
   */
  all<TResult extends FactoryResultLike<TOkResultCtor, TErrorResultCtor, unknown, AbstractErrorResultDetails>>(
    results: Iterable<TResult>
  ): FactoryResultLike<TOkResultCtor, TErrorResultCtor, InferredOkValue<TResult>[], InferredErrorDetails<TResult>>;
  all<TAsyncResult extends FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, unknown, AbstractErrorResultDetails>>(
    results: Iterable<TAsyncResult>
  ): FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, InferredAsyncOkValue<TAsyncResult>[], InferredAsyncErrorDetails<TAsyncResult>>;
  all<TResult extends MaybePromise<FactoryResultLike<TOkResultCtor, TErrorResultCtor, unknown, AbstractErrorResultDetails>>>(
    results: Iterable<TResult>
  ):
      | FactoryResultLike<TOkResultCtor, TErrorResultCtor, InferredOkValue<TResult>[], InferredErrorDetails<TResult>>
      | FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, InferredAsyncOkValue<TResult>[], InferredAsyncErrorDetails<TResult>> {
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
    if (ObjectUtils.isPromiseLike(firstValue)) {
      return new Promise((resolve) => {
        void (async () => {
          const okValues: TInferredAsyncOkValue[] = [];
          const firstResolved = await (firstValue as unknown as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>);
          if (firstResolved.isError) {
            resolve(firstResolved as unknown as FactoryResultLike<TOkResultCtor, TErrorResultCtor, TInferredAsyncOkValue[], TInferredAsyncErrorDetails>);
            return;
          }
          okValues.push(firstResolved.value);

          for (let next = iterator.next(); !next.done; next = iterator.next()) {
            const resolved = await (next.value as unknown as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>);
            if (resolved.isError) {
              resolve(resolved as unknown as FactoryResultLike<TOkResultCtor, TErrorResultCtor, TInferredAsyncOkValue[], TInferredAsyncErrorDetails>);
              return;
            }
            okValues.push(resolved.value);
          }

          resolve(this.ok(okValues));
        })();
      });
    }

    const firstValueAsResult = firstValue as unknown as ResultLike<TInferredOkValue, TInferredErrorDetails>;
    if (firstValueAsResult.isError) {
      return firstValueAsResult as unknown as FactoryResultLike<TOkResultCtor, TErrorResultCtor, TInferredOkValue[], TInferredErrorDetails>;
    }

    const okValues: TInferredOkValue[] = [firstValueAsResult.value!];
    for (let next = iterator.next(); !next.done; next = iterator.next()) {
      const result = next.value as unknown as ResultLike<TInferredOkValue, TInferredErrorDetails>;
      if (result.isError) {
        return result as unknown as FactoryResultLike<TOkResultCtor, TErrorResultCtor, TInferredOkValue[], TInferredErrorDetails>;
      }
      okValues.push(result.value!);
    }

    return this.ok(okValues);
  }

  /**
   * Partitions results into ok values and error results.
   */
  partition<TResult extends FactoryResultLike<TOkResultCtor, TErrorResultCtor, unknown, AbstractErrorResultDetails>>(
    results: Iterable<TResult>
  ): {
    values: Array<InferredOkValue<TResult>>;
    errors: Array<InferredErrorDetails<TResult>>;
  };
  partition<TAsyncResult extends FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, unknown, AbstractErrorResultDetails>>(
    results: Iterable<TAsyncResult>,
  ): Promise<{
    values: Array<InferredAsyncOkValue<TAsyncResult>>;
    errors: Array<InferredAsyncErrorDetails<TAsyncResult>>;
  }>;
  partition<TResult extends MaybePromise<FactoryResultLike<TOkResultCtor, TErrorResultCtor, unknown, AbstractErrorResultDetails>>>(
    results: Iterable<TResult>
  ):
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
    if (ObjectUtils.isPromiseLike(firstValue)) {
      return new Promise((resolve) => {
        void (async () => {
          const values: TInferredAsyncOkValue[] = [];
          const errors: TInferredAsyncErrorDetails[] = [];

          const firstResolved = await (firstValue as unknown as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>);
          if (firstResolved.isOk) {
            values.push(firstResolved.value);
          } else {
            errors.push(firstResolved.errorDetails);
          }

          for (let next = iterator.next(); !next.done; next = iterator.next()) {
            const resolved = await (next.value as unknown as AsyncResult<TInferredAsyncOkValue, TInferredAsyncErrorDetails>);
            if (resolved.isOk) {
              values.push(resolved.value);
            } else {
              errors.push(resolved.errorDetails);
            }
          }

          resolve({ values, errors });
        })();
      });
    }

    const values: TInferredOkValue[] = [];
    const errors: TInferredErrorDetails[] = [];
    const firstValueAsResult = firstValue as unknown as ResultLike<TInferredOkValue, TInferredErrorDetails>;
    if (firstValueAsResult.isOk) {
      values.push(firstValueAsResult.value!);
    } else {
      errors.push(firstValueAsResult.errorDetails!);
    }

    for (let next = iterator.next(); !next.done; next = iterator.next()) {
      const result = next.value as unknown as ResultLike<TInferredOkValue, TInferredErrorDetails>;
      if (result.isOk) {
        values.push(result.value!);
      } else {
        errors.push(result.errorDetails!);
      }
    }

    return { values, errors };
  }

  /**
   * Creates a Result Pattern `Result` from executing the given asynchronous function.
   * If the function throws an error, it is caught, logged (at the Error level) and returned as an ErrorResult with the default error result details.
   */
  tryCatchDefault<TOkValue>(
    logProperties: LogPropertiesObject,
    fn: () => Promise<TOkValue>
  ): FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TDefaultErrorDetails>;
  tryCatchDefault<TOkValue>(
    logProperties: LogPropertiesObject,
    fn: () => TOkValue
  ): FactoryResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TDefaultErrorDetails>;
  tryCatchDefault<TOkValue>(
    logProperties: LogPropertiesObject,
    fn: () => MaybePromise<TOkValue>
  ):
      | FactoryResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TDefaultErrorDetails>
      | FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TDefaultErrorDetails> {
    try {
      const out = fn();
      if (ObjectUtils.isPromiseLike(out)) {
        return Promise.resolve(out)
          .then((value) => this.ok(value))
          .catch((err: ErrorMessageOrObject) => this.options.fromErrorObject(logProperties, err));
      }

      return this.ok(out);
    } catch (err: unknown) {
      return this.options.fromErrorObject(logProperties, err);
    }
  }

  /**
   * Creates a Result Pattern `Result` from executing the given asynchronous function.
   * If the function throws an error, it is caught and the given error result factory is called.
   */
  tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>(
    fn: () => Promise<TOkValue>,
    errorResultFactory: (err: ErrorMessageOrObject) => FactoryErrorResult<TErrorResultCtor, TErrorDetails, never>
  ): FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails>;

  /**
   * Creates a Result Pattern `Result` from executing the given synchronous function.
   * If the function throws an error, it is caught and the given error result factory is called.
   */
  tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>(
    fn: () => TOkValue,
    errorResultFactory: (err: ErrorMessageOrObject) => FactoryErrorResult<TErrorResultCtor, TErrorDetails, never>
  ): FactoryResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails>;
  tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>(
    fn: () => MaybePromise<TOkValue>,
    errorResultFactory: (err: ErrorMessageOrObject) => FactoryErrorResult<TErrorResultCtor, TErrorDetails, never>
  ):
      | FactoryResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails>
      | FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails> {
    try {
      const out = fn();
      if (ObjectUtils.isPromiseLike(out)) {
        return Promise.resolve(out)
          .then((value) => this.ok(value))
          .catch((err: ErrorMessageOrObject) => errorResultFactory(err));
      }

      return this.ok(out);
    } catch (err: unknown) {
      return errorResultFactory(err);
    }
  }

  wrapDefault<TFunction extends AnyAsyncFunction>(
    logProperties: LogPropertiesObject,
    fn: TFunction,
  ): (...args: Parameters<TFunction>) => FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TDefaultErrorDetails>;

  /**
   * @returns a function that wraps the given function in a try-catch block. If the function throws an error, it is caught, logged at the Error level and the default error result factory is called.
   * 
   * @param logProperties the log properties to use when logging the error
   * @param fn the function to wrap 
   */
  wrapDefault<TFunction extends AnyFunction>(
    logProperties: LogPropertiesObject,
    fn: TFunction,
  ): (...args: Parameters<TFunction>) => FactoryResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TDefaultErrorDetails>;
  wrapDefault<TFunction extends AnyFunction | AnyAsyncFunction>(
    logProperties: LogPropertiesObject,
    fn: AnyFunction | AnyAsyncFunction,
  ) {
    return ((...args: Parameters<TFunction>) => this.tryCatchDefault(logProperties, () => fn(...args))) as
      (...args: Parameters<TFunction>) =>
        | FactoryResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TDefaultErrorDetails>
        | FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TDefaultErrorDetails>;
  }

  wrap<TFunction extends AnyAsyncFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: TFunction,
    errorResultFactory: (err: ErrorMessageOrObject) => FactoryErrorResult<TErrorResultCtor, TErrorDetails, never>,
  ): (...args: Parameters<TFunction>) => FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TErrorDetails>;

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
  wrap<TFunction extends AnyFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: TFunction,
    errorResultFactory: (err: ErrorMessageOrObject) => FactoryErrorResult<TErrorResultCtor, TErrorDetails, never>,
  ): (...args: Parameters<TFunction>) => FactoryResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TErrorDetails>;
  wrap<TFunction extends AnyFunction | AnyAsyncFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: AnyFunction | AnyAsyncFunction,
    errorResultFactory: (err: ErrorMessageOrObject) => FactoryErrorResult<TErrorResultCtor, TErrorDetails, never>,
  ) {
    return ((...args: Parameters<TFunction>) => this.tryCatch(() => fn(...args), errorResultFactory)) as
      (...args: Parameters<TFunction>) =>
        | FactoryResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TErrorDetails>
        | FactoryAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TErrorDetails>;
  }
}

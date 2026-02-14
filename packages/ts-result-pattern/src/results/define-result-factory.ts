// Types 
import type { AnyAsyncFunction, AnyFunction, MaybePromise } from 'ts-result-pattern';
import type { CustomOkResultConstructor, CustomErrorResultConstructor, DefineResultFactoryOptions, DefinedAsyncResultLike, DefinedErrorResult, DefinedOkResult, DefinedResultLike } from './define-result-factory.types';
import type { ErrorMessageOrObject, LogPropertiesObject } from './result.types';
import type { ResultConstructors } from 'src/config/result-pattern-config.types';

// Config
import { ResultPatternConfig } from 'src/config/result-pattern-config';

// Error Result Details
import type { AbstractErrorResultDetails } from './abstract-error-result-details';

// Utilities
import { ResultFactory } from './result-factory';
import { ObjectUtils } from 'src/objects/object.utilities';

/**
 * Base class for consumer-focused result factories with strong typing for custom Ok/Error result classes.
 *
 * This class configures the underlying runtime constructors and composes existing `ResultFactory`
 * internals so consumers only implement a minimal custom contract.
 */
export class DefinedResultFactory<
  TOkResultCtor extends CustomOkResultConstructor,
  TErrorResultCtor extends CustomErrorResultConstructor,
  TDefaultErrorDetails extends AbstractErrorResultDetails
> {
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
  ok(): DefinedOkResult<TOkResultCtor, void, never>;
  ok<TOkValue>(okValue: TOkValue): DefinedOkResult<TOkResultCtor, TOkValue, never>;
  ok<TOkValue>(okValue?: TOkValue) {
    if (arguments.length === 0) {
      return ResultFactory.ok() as unknown as DefinedOkResult<TOkResultCtor, void, never>;
    }
    return ResultFactory.ok(okValue as TOkValue) as unknown as DefinedOkResult<TOkResultCtor, TOkValue, never>;
  }

  /**
   * Creates a Result Pattern `Result` from executing the given asynchronous function.
   * If the function throws an error, it is caught, logged (at the Error level) and returned as an ErrorResult with the default error result details.
   */
  tryCatchDefault<TOkValue>(
    logProperties: LogPropertiesObject,
    fn: () => Promise<TOkValue>
  ): DefinedAsyncResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TDefaultErrorDetails>;
  tryCatchDefault<TOkValue>(
    logProperties: LogPropertiesObject,
    fn: () => TOkValue
  ): DefinedResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TDefaultErrorDetails>;
  tryCatchDefault<TOkValue>(
    logProperties: LogPropertiesObject,
    fn: () => MaybePromise<TOkValue>
  ) {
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
    errorResultFactory: (err: ErrorMessageOrObject) => DefinedErrorResult<TErrorResultCtor, TErrorDetails, never>
  ): DefinedAsyncResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails>;

  /**
   * Creates a Result Pattern `Result` from executing the given synchronous function.
   * If the function throws an error, it is caught and the given error result factory is called.
   */
  tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>(
    fn: () => TOkValue,
    errorResultFactory: (err: ErrorMessageOrObject) => DefinedErrorResult<TErrorResultCtor, TErrorDetails, never>
  ): DefinedResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails>;
  tryCatch<TOkValue, TErrorDetails extends AbstractErrorResultDetails>(
    fn: () => MaybePromise<TOkValue>,
    errorResultFactory: (err: ErrorMessageOrObject) => DefinedErrorResult<TErrorResultCtor, TErrorDetails, never>
  ) {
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
  ): (...args: Parameters<TFunction>) => DefinedAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TDefaultErrorDetails>;

  /**
   * @returns a function that wraps the given function in a try-catch block. If the function throws an error, it is caught, logged at the Error level and the default error result factory is called.
   * 
   * @param logProperties the log properties to use when logging the error
   * @param fn the function to wrap 
   */
  wrapDefault<TFunction extends AnyFunction>(
    logProperties: LogPropertiesObject,
    fn: TFunction,
  ): (...args: Parameters<TFunction>) => DefinedResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TDefaultErrorDetails>;
  wrapDefault<TFunction extends AnyFunction | AnyAsyncFunction>(
    logProperties: LogPropertiesObject,
    fn: AnyFunction | AnyAsyncFunction,
  ) {
    return ((...args: Parameters<TFunction>) => this.tryCatchDefault(logProperties, () => fn(...args))) as
      (...args: Parameters<TFunction>) =>
        | DefinedResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TDefaultErrorDetails>
        | DefinedAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TDefaultErrorDetails>;
  }

  wrap<TFunction extends AnyAsyncFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: TFunction,
    errorResultFactory: (err: ErrorMessageOrObject) => DefinedErrorResult<TErrorResultCtor, TErrorDetails, never>,
  ): (...args: Parameters<TFunction>) => DefinedAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TErrorDetails>;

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
    errorResultFactory: (err: ErrorMessageOrObject) => DefinedErrorResult<TErrorResultCtor, TErrorDetails, never>,
  ): (...args: Parameters<TFunction>) => DefinedResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TErrorDetails>;
  wrap<TFunction extends AnyFunction | AnyAsyncFunction, TErrorDetails extends AbstractErrorResultDetails>(
    fn: AnyFunction | AnyAsyncFunction,
    errorResultFactory: (err: ErrorMessageOrObject) => DefinedErrorResult<TErrorResultCtor, TErrorDetails, never>,
  ) {
    return ((...args: Parameters<TFunction>) => this.tryCatch(() => fn(...args), errorResultFactory)) as
      (...args: Parameters<TFunction>) =>
        | DefinedResultLike<TOkResultCtor, TErrorResultCtor, ReturnType<TFunction>, TErrorDetails>
        | DefinedAsyncResultLike<TOkResultCtor, TErrorResultCtor, Awaited<ReturnType<TFunction>>, TErrorDetails>;
  }
}

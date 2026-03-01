import type { AbstractErrorResultDetails } from './abstract-error-result-details';
import type { LogPropertiesObject, ResultLike, ResultOperations } from './result.types';

/**
 * Structural constructor type for custom OkResult classes.
 */
export type CustomOkResultConstructor = new (value: unknown) => {
  readonly isOk: true;
  readonly isError: false;
  readonly value: unknown;
};

/**
 * Structural constructor type for custom ErrorResult classes.
 */
export type CustomErrorResultConstructor = new (errorDetails: AbstractErrorResultDetails) => {
  readonly isOk: false;
  readonly isError: true;
  readonly errorDetails: AbstractErrorResultDetails;
};

/**
 * Type helper representing the custom ok result instance produced by a configured result factory.
 */
export type FactoryOkResult<
  TOkResultCtor extends CustomOkResultConstructor,
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails = never
> = Omit<InstanceType<TOkResultCtor>, 'value' | 'errorDetails' | 'isOk' | 'isError' | keyof ResultOperations<unknown, never>> & Extract<ResultLike<TOkValue, TErrorDetails>, { readonly isOk: true }>;

/**
 * Type helper representing the custom error result instance produced by a configured result factory.
 */
export type FactoryErrorResult<
  TErrorResultCtor extends CustomErrorResultConstructor,
  TErrorDetails extends AbstractErrorResultDetails,
  TOkValue = never
> = Omit<InstanceType<TErrorResultCtor>, 'value' | 'errorDetails' | 'isOk' | 'isError' | keyof ResultOperations<unknown, never>> & Extract<ResultLike<TOkValue, TErrorDetails>, { readonly isOk: false }>;

/**
 * Type helper representing all synchronous results produced by a configured result factory.
 */
export type FactoryResultLike<
  TOkResultCtor extends CustomOkResultConstructor,
  TErrorResultCtor extends CustomErrorResultConstructor,
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails
> =
  | FactoryOkResult<TOkResultCtor, TOkValue, TErrorDetails>
  | FactoryErrorResult<TErrorResultCtor, TErrorDetails, TOkValue>;

/**
 * Type helper representing all asynchronous results produced by a configured result factory.
 */
export type FactoryAsyncResultLike<
  TOkResultCtor extends CustomOkResultConstructor,
  TErrorResultCtor extends CustomErrorResultConstructor,
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails
> = Promise<FactoryResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails>>;

/**
 * Contract for defining a strongly-typed consumer result factory with custom Ok/Error result classes.
 */
export type DefineResultFactoryOptions<
  TOkResultCtor extends CustomOkResultConstructor,
  TErrorResultCtor extends CustomErrorResultConstructor,
  TDefaultErrorDetails extends AbstractErrorResultDetails
> = {
  /**
   * Constructor for the consumer's custom OkResult implementation.
   */
  okResultCtor: TOkResultCtor;

  /**
   * Constructor for the consumer's custom ErrorResult implementation.
   */
  errorResultCtor: TErrorResultCtor;

  /**
   * Maps unknown thrown values to the consumer's default error result.
   */
  fromErrorObject: (
    logProperties: LogPropertiesObject,
    err: unknown,
  ) => FactoryErrorResult<TErrorResultCtor, TDefaultErrorDetails, never>;
};

import type { AbstractErrorResultDetails } from './abstract-error-result-details';
import type { LogPropertiesObject } from './result.types';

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
export type DefinedOkResult<
  TOkResultCtor extends CustomOkResultConstructor,
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails = never
> = InstanceType<TOkResultCtor> & {
  readonly isOk: true;
  readonly isError: false;
  readonly value: TOkValue;
  readonly errorDetails?: TErrorDetails | undefined;
};

/**
 * Type helper representing the custom error result instance produced by a configured result factory.
 */
export type DefinedErrorResult<
  TErrorResultCtor extends CustomErrorResultConstructor,
  TErrorDetails extends AbstractErrorResultDetails,
  TOkValue = never
> = InstanceType<TErrorResultCtor> & {
  readonly isOk: false;
  readonly isError: true;
  readonly value?: TOkValue | undefined;
  readonly errorDetails: TErrorDetails;
};

/**
 * Type helper representing all synchronous results produced by a configured result factory.
 */
export type DefinedResultLike<
  TOkResultCtor extends CustomOkResultConstructor,
  TErrorResultCtor extends CustomErrorResultConstructor,
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails
> =
  | DefinedOkResult<TOkResultCtor, TOkValue, TErrorDetails>
  | DefinedErrorResult<TErrorResultCtor, TErrorDetails, TOkValue>;

/**
 * Type helper representing all asynchronous results produced by a configured result factory.
 */
export type DefinedAsyncResultLike<
  TOkResultCtor extends CustomOkResultConstructor,
  TErrorResultCtor extends CustomErrorResultConstructor,
  TOkValue,
  TErrorDetails extends AbstractErrorResultDetails
> = Promise<DefinedResultLike<TOkResultCtor, TErrorResultCtor, TOkValue, TErrorDetails>>;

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
  ) => DefinedErrorResult<TErrorResultCtor, TDefaultErrorDetails, never>;
};

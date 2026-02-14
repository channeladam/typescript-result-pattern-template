import type { AbstractErrorResult } from 'src/results/abstract-error-result';
import type { AbstractErrorResultDetails } from 'src/results/abstract-error-result-details';
import type { AbstractOkResult } from 'src/results/abstract-ok-result';
import type { ConcreteConstructor } from 'src/objects/object.types';

/**
 * Public options for the Result Pattern package.
 */
export type ResultPatternOptions<TOkValue = unknown, TErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails> = {
  /**
   * Default fallback error message when none is provided.
   */
  defaultErrorMessage?: string;

  /**
   * Constructors for OkResult, ErrorResult and ResultLikePromise used inside the package.
   */
  resultConstructors?: Partial<ResultConstructors<TOkValue, TErrorDetails>>;

  /**
   * Handler to create an ErrorResult when a catch-default path is triggered.
   */
  catchDefaultHandler?: CatchDefaultHandler;
};

/**
 * Internal shape for injectable constructors.
 */
export type ResultConstructors<TOkValue = unknown, TErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails> = {
  okResultCtor: ConcreteConstructor<AbstractOkResult<TOkValue, TErrorDetails>>;
  errorResultCtor: ConcreteConstructor<AbstractErrorResult<TErrorDetails>>;
};

/**
 * Context passed to the catch-default handler.
 */
export type CatchDefaultContext<TOkValue = unknown, TErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails> = {
  logProperties: unknown;
  errorCode?: unknown | undefined;
  error: unknown;
  okValue?: TOkValue;
  errorDetails?: TErrorDetails;
};

/**
 * Handler to build an ErrorResult for catch-default flows.
 */
export type CatchDefaultHandler = (ctx: CatchDefaultContext) => AbstractErrorResult<AbstractErrorResultDetails>;

import type { AbstractErrorResult } from './src/results/abstract-error-result';
import type { AbstractErrorResultDetails } from './src/results/error-result-details/abstract-error-result-details';
import type { AbstractOkResult } from './src/results/abstract-ok-result';
import type { AbstractResultLikePromise } from './src/results/abstract-result-like-promise';
import type { ConcreteConstructor, Constructor, MaybePromise } from './src/objects/object.types';
import type { ErrorResultDetailsDiscriminantTag } from './src/results/error-result-details.types';

/**
 * Public options for the Result Pattern package.
 */
export interface ResultPatternOptions {
  /**
   * Default fallback error message when none is provided.
   */
  defaultErrorMessage?: string;

  /**
   * Optional map of error handlers keyed by discriminant tag.
   */
  errorHandlers?: ErrorHandlerMap;

  /**
   * Constructors for OkResult, ErrorResult and ResultLikePromise used inside the package.
   */
  resultConstructors?: Partial<ResultConstructors>;

  /**
   * Handler to create an ErrorResult when a catch-default path is triggered.
   */
  catchDefaultHandler?: CatchDefaultHandler;
}

/**
 * Function signature for handling custom error details.
 */
export type ErrorHandler<TErrorReturn = unknown> = (details: AbstractErrorResultDetails) => MaybePromise<TErrorReturn>;

/**
 * A map of discriminant tag to handler.
 */
export type ErrorHandlerMap<TErrorReturn = unknown> = Partial<Record<ErrorResultDetailsDiscriminantTag | string, ErrorHandler<TErrorReturn>>>;

/**
 * Internal shape for injectable constructors.
 */
export interface ResultConstructors {
  okResultCtor: ConcreteConstructor<AbstractOkResult<any, any>>;
  errorResultCtor: ConcreteConstructor<AbstractErrorResult<any, any>>;
  resultLikePromiseCtor: ConcreteConstructor<AbstractResultLikePromise<any, any>>;
}

/**
 * Context passed to the catch-default handler.
 */
export interface CatchDefaultContext<TOkValue = unknown, TErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails> {
  logProperties: unknown;
  error: unknown;
  okValue?: TOkValue;
  errorDetails?: TErrorDetails;
}

/**
 * Handler to build an ErrorResult for catch-default flows.
 */
export type CatchDefaultHandler = (ctx: CatchDefaultContext) => AbstractErrorResult<AbstractErrorResultDetails>;

/**
 * Internal sentinel for handlers that did not match.
 */
export const ERROR_HANDLER_NOT_ROUTED = Symbol('ResultPattern.ERROR_HANDLER_NOT_ROUTED');

const state: {
  defaultErrorMessage: string;
  errorHandlers: Map<string, ErrorHandler>;
  resultConstructors: ResultConstructors;
  catchDefaultHandler: CatchDefaultHandler;
} = {
  defaultErrorMessage: 'Sorry, something went wrong.',
  errorHandlers: new Map<string, ErrorHandler>(),
  resultConstructors: {
    // These defaults will be overwritten by configureResultPattern from the consumer (outside the package).
    okResultCtor: undefined as unknown as ConcreteConstructor<AbstractOkResult<any, any>>,
    errorResultCtor: undefined as unknown as ConcreteConstructor<AbstractErrorResult<any, any>>,
    resultLikePromiseCtor: undefined as unknown as ConcreteConstructor<AbstractResultLikePromise<any, any>>,
  },
  catchDefaultHandler: undefined as unknown as CatchDefaultHandler,
};

/**
 * Override the default fallback error message.
 */
export function setDefaultErrorMessage(message: string): void {
  state.defaultErrorMessage = message;
}

/**
 * Resolve the default fallback error message.
 */
export function getDefaultErrorMessage(): string {
  return state.defaultErrorMessage;
}

/**
 * Register or replace a single handler for a discriminant tag.
 */
export function setErrorHandler(tag: string, handler: ErrorHandler): void {
  state.errorHandlers.set(tag, handler);
}

/**
 * Replace the entire error handler map.
 */
export function setErrorHandlerMap(map: ErrorHandlerMap): void {
  state.errorHandlers.clear();
  Object.entries(map).forEach(([tag, handler]) => {
    if (handler) {
      state.errorHandlers.set(tag, handler);
    }
  });
}

/**
 * Dispatch to a custom error handler for the given discriminant tag, if registered.
 */
export function dispatchCustomErrorHandler<TErrorReturn = unknown>(
  tag: ErrorResultDetailsDiscriminantTag | string,
  details: AbstractErrorResultDetails,
): MaybePromise<TErrorReturn> | typeof ERROR_HANDLER_NOT_ROUTED {
  const handler = state.errorHandlers.get(tag);
  if (!handler) {
    return ERROR_HANDLER_NOT_ROUTED;
  }
  return handler(details) as MaybePromise<TErrorReturn>;
}

/**
 * Apply options in a single call (useful for bootstrapping in Nest or plain Node).
 */
export function configureResultPattern(options: ResultPatternOptions): void {
  if (options.defaultErrorMessage) {
    setDefaultErrorMessage(options.defaultErrorMessage);
  }
  if (options.errorHandlers) {
    setErrorHandlerMap(options.errorHandlers);
  }
  if (options.resultConstructors) {
    setResultConstructors(options.resultConstructors);
  }
  if (options.catchDefaultHandler) {
    setCatchDefaultHandler(options.catchDefaultHandler);
  }
}

/**
 * Inject constructors for Result types used within the package.
 */
export function setResultConstructors(constructors: Partial<ResultConstructors>): void {
  state.resultConstructors = {
    ...state.resultConstructors,
    ...constructors,
  };
}

/**
 * Resolve the constructors configured for Result types.
 */
export function getResultConstructors(): ResultConstructors {
  return state.resultConstructors;
}

/**
 * Inject a handler used by catch-default flows to build an ErrorResult.
 */
export function setCatchDefaultHandler(handler: CatchDefaultHandler): void {
  state.catchDefaultHandler = handler;
}

/**
 * Resolve the catch-default handler.
 */
export function getCatchDefaultHandler(): CatchDefaultHandler {
  return state.catchDefaultHandler;
}

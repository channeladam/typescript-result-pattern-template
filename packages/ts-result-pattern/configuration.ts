import type { MaybePromise } from './src/objects/object.types';
import type { AbstractErrorResultDetails } from './src/results/error-result-details/abstract-error-result-details';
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
 * Internal sentinel for handlers that did not match.
 */
export const ERROR_HANDLER_NOT_ROUTED = Symbol('ResultPattern.ERROR_HANDLER_NOT_ROUTED');

const state: {
  defaultErrorMessage: string;
  errorHandlers: Map<string, ErrorHandler>;
} = {
  defaultErrorMessage: 'Sorry, something went wrong.',
  errorHandlers: new Map<string, ErrorHandler>(),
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
}

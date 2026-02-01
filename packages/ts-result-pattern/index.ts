export {
  configureResultPattern,
  setDefaultErrorMessage,
  getDefaultErrorMessage,
  setErrorHandler,
  setErrorHandlerMap,
  dispatchCustomErrorHandler,
  type ResultPatternOptions,
  type ErrorHandler,
  type ErrorHandlerMap,
  ERROR_HANDLER_NOT_ROUTED,
} from './configuration';

export {
  StandardErrorResultDetailsDiscriminantTags,
  type ErrorResultDetailsDiscriminantTag,
  type StandardErrorResultDetailsDiscriminantTag,
  type CustomErrorResultDetailsDiscriminantTag,
  type CustomErrorResultDetailsDiscriminantTagMap,
} from './src/results/error-result-details.types';

export type {
  AllCustomErrorResultDetails,
  AllCustomErrorResultDetailsMap,
  AllErrorResultDetails,
  ResultLike,
  AsyncResult,
  AsyncResultLike,
  ResultDiscriminantTag,
  ErrorResultFactory,
  ResultOperations,
  MatchHandlers,
  MatchCatchDefaultHandlers,
  MatchCatchHandlers,
  StandardErrorDetailsMatchHandlers,
} from './src/results/result.types';

export { ResultFactory } from './src/results/result-factory';
export { AbstractResultLikePromise } from './src/results/abstract-result-like-promise';
export type { Result } from './src/results/result.types';

export type { StandardLogPropertiesCore } from './src/logging/logging.types';

export { AbstractErrorResultDetails } from './src/results/error-result-details/abstract-error-result-details';
export { AbstractErrorResult } from './src/results/abstract-error-result';
export { AbstractOkResult } from './src/results/abstract-ok-result';
export { ResultDiscriminantTags } from './src/results/result.values';
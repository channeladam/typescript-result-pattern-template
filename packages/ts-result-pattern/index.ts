export {
  configureResultPattern,
  getCatchDefaultHandler,
  getDefaultErrorMessage,
  getResultConstructors,
  setCatchDefaultHandler,
  setDefaultErrorMessage,
  setResultConstructors,
  type ResultPatternOptions,
} from './configuration';

export type {
  MaybePromise,
} from './src/objects/object.types';

export type {
  AsyncResult,
  AsyncResultLike,
  ErrorMessageOrObject,
  ErrorResultFactory,
  LogPropertiesDictionary,
  MatchHandlers,
  MatchCatchHandlers,
  Result,
  ResultDiscriminantTag,
  ResultLike,
  ResultOperations,
} from './src/results/result.types';

export {
  ERROR_RESULT_DETAILS_NOT_ROUTED,
} from './src/results/error-result-details.types';

export { ResultFactory } from './src/results/result-factory';

export type { AbstractErrorResultDetails } from './src/results/error-result-details/abstract-error-result-details';
export { AbstractErrorResult } from './src/results/abstract-error-result';
export { AbstractOkResult } from './src/results/abstract-ok-result';
export { ResultLikePromise } from './src/results/result-like-promise';
export { ResultDiscriminantTags } from './src/results/result.values';

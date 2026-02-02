export {
  configureResultPattern,
  setDefaultErrorMessage,
  getDefaultErrorMessage,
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
  MatchCatchDefaultHandlers,
  MatchCatchHandlers,
  MatchHandlers,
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
export { AbstractResultLikePromise } from './src/results/abstract-result-like-promise';
export { ResultDiscriminantTags } from './src/results/result.values';

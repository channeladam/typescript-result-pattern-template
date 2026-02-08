export {
  type ResultPatternOptions,
} from './src/config/result-pattern-config.types';

export {
  ResultPatternConfig,
} from './src/config/result-pattern-config';

export type {
  MaybePromise,
  NotError
} from './src/objects/object.types';

export { ObjectUtils } from './src/objects/object.utilities';
export { StringUtils } from './src/strings/string.utilities';

export type {
  AsyncResult,
  AsyncResultLike,
  ErrorMessageOrObject,
  ErrorResultFactory,
  LogPropertiesObject,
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

export type { AbstractErrorResultDetails } from './src/results/abstract-error-result-details';
export { AbstractErrorResult } from './src/results/abstract-error-result';
export { AbstractOkResult } from './src/results/abstract-ok-result';
export { ResultLikePromise } from './src/results/result-like-promise';
export { ResultDiscriminantTags } from './src/results/result.values';

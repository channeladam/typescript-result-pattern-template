export {
  type ResultPatternOptions,
  type ResultConstructors,
} from './src/config/result-pattern-config.types';

export {
  ResultPatternConfig,
} from './src/config/result-pattern-config';

export type {
  AnyAsyncFunction,
  AnyFunction,
  MaybePromise,
  NotError
} from './src/objects/object.types';

export { ObjectUtils } from './src/objects/object.utilities';
export { StringUtils } from './src/strings/string.utilities';

export type {
  ErrorMatchHandler,
  ErrorMessageOrObject,
  ErrorResultFactory,
  LogPropertiesObject,
  MatchHandlers,
  MatchCatchHandlers,
  OkMatchHandler,
  ResultDiscriminantTag,
  ResultLike,
} from './src/results/result.types';

export {
  ERROR_RESULT_DETAILS_NOT_ROUTED,
} from './src/results/error-result-details.types';

export { FactoryResultFactory } from './src/results/defined-result-factory';

export type {
  FactoryAsyncResultLike,
  FactoryErrorResult,
  FactoryOkResult,
  FactoryResultLike,
  DefineResultFactoryOptions,
  CustomOkResultConstructor,
  CustomErrorResultConstructor,
} from './src/results/defined-result-factory.types';

export type { AbstractErrorResultDetails } from './src/results/abstract-error-result-details';
export { AbstractErrorResult } from './src/results/abstract-error-result';
export { AbstractOkResult } from './src/results/abstract-ok-result';
export { AbstractResult } from './src/results/abstract-result';
export { ResultLikePromise } from './src/results/result-like-promise';
export { ResultDiscriminantTags } from './src/results/result.values';

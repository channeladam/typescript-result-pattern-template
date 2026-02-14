import type {
  AbstractErrorResultDetails,
  DefinedAsyncResultLike,
  DefinedResultLike,
  DefinedOkResult,
  DefinedErrorResult
} from 'ts-result-pattern';

import { TestErrorResult } from './test-error-result';
import { TestOkResult } from './test-ok-result';
import { TestResultFactory } from './test-result-factory';

/**
 * The main `Result` namespace-like factory object that you will use.
 */
export const Result = new TestResultFactory();

/**
 * Type alias for an Ok result.
 */
export type ResultOk<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never> = DefinedOkResult<typeof TestOkResult, TOkValue, TErrorDetails>;

/**
 * Type alias for an Error result.
 */
export type ResultError<TErrorDetails extends AbstractErrorResultDetails, TOkValue = never> = DefinedErrorResult<typeof TestErrorResult, TErrorDetails, TOkValue>;

/**
 * The main `Result` type to return from your synchronous functions.
 */ 
export type Result<TOkValue, TErrorDetails extends AbstractErrorResultDetails> =
  [TOkValue] extends [never]
    ? ResultError<TErrorDetails, TOkValue>
    : [TErrorDetails] extends [never]
      ? ResultOk<TOkValue, TErrorDetails>
      : ResultOk<TOkValue, TErrorDetails> | ResultError<TErrorDetails, TOkValue>;

/**
 * The main `Result` type to return from your asynchronous functions.
 */
export type AsyncResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails> = Promise<Result<TOkValue, TErrorDetails>>;

/**
 * A type for all the synchronous `Result` types. 
 */
export type ResultLike<TOkValue, TErrorDetails extends AbstractErrorResultDetails> = DefinedResultLike<typeof TestOkResult, typeof TestErrorResult, TOkValue, TErrorDetails>;

/**
 * A type for all the `AsyncResult` types.
 */
export type AsyncResultLike<TOkValue, TErrorDetails extends AbstractErrorResultDetails> = DefinedAsyncResultLike<typeof TestOkResult, typeof TestErrorResult, TOkValue, TErrorDetails>;

import type { AbstractErrorResultDetails, AsyncResult as AsyncResultImport, Result as ResultTypeImport } from 'ts-result-pattern';
import { CustomResultFactory } from "./custom-result-factory";

/**
 * The main `Result` type to return from your synchronous functions.
 */ 
export type Result<TOkValue, TErrorDetails extends AbstractErrorResultDetails> = ResultTypeImport<TOkValue, TErrorDetails>;

/**
 * The main `Result` type to return from your asynchronous functions.
 */
export type AsyncResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails> = AsyncResultImport<TOkValue, TErrorDetails>;

/**
 * The main `Result` value that you will use - an shorter alias for the ResultFactory.
 */
export const Result = CustomResultFactory;

import { type AbstractErrorResultDetails, AbstractOkResult, type ErrorMessageOrObject, type LogPropertiesObject } from "ts-result-pattern";

import type { TestErrorResult } from "./test-error-result";
import { Result } from './test-result.types';
import { withErrorResultDetailsTypeNarrowing } from "./test-error-result-details.mixins";

/**
 * Base class for TestOkResult that extends AbstractOkResult.
 * This allows us to use the type narrowing mixin while maintaining the proper inheritance chain.
 */
abstract class BaseTestOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never>
  extends AbstractOkResult<TOkValue, TErrorDetails> {}

/**
 * An OkResult implementation for testing.
 * Uses a type narrowing mixin to provide type-safe access to error details.
 */
export class TestOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never>
    extends withErrorResultDetailsTypeNarrowing(BaseTestOkResult)<TOkValue, TErrorDetails> {

  /**
   * Creates an error result to be returned from `foldCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createFoldCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_FOLD_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `matchCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createMatchCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_MATCH_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `tapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createTapCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_TAP_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `mapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createMapCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_MAP_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `andThenCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createAndThenCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): TestErrorResult<AbstractErrorResultDetails> {
    return Result.technicalError(logProperties, "DEFAULT_AND_THEN_ERROR", (error as Error).message ?? 'Bummer');
  }
}

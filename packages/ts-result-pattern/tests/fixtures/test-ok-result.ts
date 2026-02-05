import { AbstractErrorResult, type AbstractErrorResultDetails, AbstractOkResult, type ErrorMessageOrObject, type LogPropertiesObject } from "ts-result-pattern";
import { TestResultFactory } from './test-result-factory';

/**
 * 
 */
export class TestOkResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = never>
    extends AbstractOkResult<TOkValue, TErrorDetails> {

  /**
   * Creates an error result to be returned from `foldCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createFoldCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError(logProperties, "FOLD_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `matchCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createMatchCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError(logProperties, "MATCH_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `tapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createTapCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError(logProperties, "TAP_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `mapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createMapCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError(logProperties, "MAP_ERROR", (error as Error).message ?? 'Bummer');
  }

  /**
   * Creates an error result to be returned from `andThenCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createAndThenCatchDefaultErrorResult<TLogProperties extends LogPropertiesObject>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError(logProperties, "AND_THEN_ERROR", (error as Error).message ?? 'Bummer');
  }
}

import { AbstractErrorResult, type AbstractErrorResultDetails, AbstractOkResult, type ErrorMessageOrObject, type LogPropertiesDictionary } from "ts-result-pattern";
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
  protected override createFoldCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "FOLD_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }

  /**
   * Creates an error result to be returned from `matchCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createMatchCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "MATCH_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }

  /**
   * Creates an error result to be returned from `tapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createTapCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "TAP_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }

  /**
   * Creates an error result to be returned from `mapCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createMapCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "MAP_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }

  /**
   * Creates an error result to be returned from `andThenCatchDefault` if the onOk callback throws an error.
   * @param logProperties The log properties to use for logging if the onOk callback throws an error.
   * @param error The error that was thrown by the onOk callback.
   */
  protected override createAndThenCatchDefaultErrorResult<TLogProperties extends LogPropertiesDictionary>(logProperties: TLogProperties, error: ErrorMessageOrObject): AbstractErrorResult<AbstractErrorResultDetails> {
    return TestResultFactory.technicalError({ ...logProperties, errorCode: "AND_THEN_ERROR", errorMessage: (error as Error).message ?? 'Bummer' });
  }
}

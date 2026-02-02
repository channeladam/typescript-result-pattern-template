import { ResultFactory } from 'ts-result-pattern';
import {
  TechnicalErrorResultDetails,
  type TestErrorResultDetailsOptions,
} from './test-error-result-details';
import { TestErrorResult } from './test-error-result';

const classContext = 'TestResultFactory';

export class TestResultFactory extends ResultFactory {

  /**
   * Creates a Result Pattern ErrorResult with TechnicalErrorResultDetails (and logs at the Error level if options.log is not false).
   */
  static technicalError(options: TestErrorResultDetailsOptions): TestErrorResult<TechnicalErrorResultDetails> {
    return new TestErrorResult(new TechnicalErrorResultDetails(options));
  }
}

// Types
import { TestAbstractErrorResultDetails } from './test-abstract-error-result-details';
import { ErrorResultDetailsDiscriminantTags, type ErrorResultDetailsConstructorOptions } from '../test-error-result-details.types';

// Utilities
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';

/**
 * An error result that represents a general technical error.
 */
export class TechnicalErrorResultDetails extends TestAbstractErrorResultDetails {
  override readonly discriminantTag = ErrorResultDetailsDiscriminantTags.TechnicalError;
  override readonly name = TechnicalErrorResultDetails.name;

  /**
   * @returns true if the object is an instance of `TechnicalErrorResultDetails`.
   */
  static isInstance(object: unknown): object is TechnicalErrorResultDetails {
    return ObjectUtils.isInstanceOf(TechnicalErrorResultDetails, object);
  }

  /**
   * Instantiates a new `TechnicalErrorResultDetails`.
   * @param options The options for the error result details.
   */
  constructor(options: ErrorResultDetailsConstructorOptions) {
    super(options);
  }
}

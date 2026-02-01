// Types
import type { ErrorResultDetailsConstructorOptions } from '../error-result-details.types';
import { ErrorResultDetailsDiscriminantTags } from '../error-result-details.types';

// Errors
import { CustomAbstractErrorResultDetails } from './custom-abstract-error-result-details';

// Utilities
import { ObjectUtils } from '../../primitives/object.utilities';

/**
 * An error result that represents a general technical error.
 */
export class TechnicalErrorResultDetails extends CustomAbstractErrorResultDetails {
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

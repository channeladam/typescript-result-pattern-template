// Types
import { TestAbstractErrorResultDetails } from './test-abstract-error-result-details';
import { ErrorResultDetailsDiscriminantTags, type ErrorResultDetailsConstructorOptions } from '../test-error-result-details.types';

// Utilities
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';

/**
 * An error result that can be returned when a logic guard/pre-condition fails.
 * This is typically a technical unexpected error / bug that should not occur during normal intended operation.
 */
export class AssertionFailedErrorResultDetails extends TestAbstractErrorResultDetails {
  override readonly discriminantTag = ErrorResultDetailsDiscriminantTags.AssertionFailedError;
  override readonly name = AssertionFailedErrorResultDetails.name;

  /**
   * @returns true if the object is an instance of `AssertionFailedErrorResultDetails`.
   */
  static isInstance(object: unknown): object is AssertionFailedErrorResultDetails {
    return ObjectUtils.isInstanceOf(AssertionFailedErrorResultDetails, object);
  }

  /**
   * Instantiates a new `AssertionFailedErrorResultDetails`.
   * @param options The options for the error result details.
   */
  constructor(options: ErrorResultDetailsConstructorOptions) {
    super(options);
  }
}

// Types
import { TestAbstractErrorResultDetails } from './test-abstract-error-result-details';
import { ErrorResultDetailsDiscriminantTags, type ErrorResultDetailsConstructorOptions } from '../test-error-result-details.types';

// Utilities
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';

/**
 * An error result that represents a user error.
 */
export class UserErrorResultDetails extends TestAbstractErrorResultDetails {
  override readonly discriminantTag = ErrorResultDetailsDiscriminantTags.UserError;
  override readonly name = UserErrorResultDetails.name;

  /**
   * @returns true if the object is an instance of `UserErrorResultDetails`.
   */
  static isInstance(object: unknown): object is UserErrorResultDetails {
    return ObjectUtils.isInstanceOf(UserErrorResultDetails, object);
  }

  /**
   * Instantiates a new `UserErrorResultDetails`.
   * @param options The options for the error result details.
   */
  constructor(options: ErrorResultDetailsConstructorOptions) {
    super(options);
  }
}

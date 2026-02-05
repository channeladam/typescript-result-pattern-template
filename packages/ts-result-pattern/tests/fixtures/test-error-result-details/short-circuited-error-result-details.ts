// Types
import { TestAbstractErrorResultDetails } from './test-abstract-error-result-details';
import { ErrorResultDetailsDiscriminantTags, type ErrorResultDetailsConstructorOptions } from '../test-error-result-details.types';

// Utilities
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';
/**
 * An expected, non-critical error result that indicates that functionality was skipped/short-circuited for an expected reason.
 */
export class ShortCircuitedErrorResultDetails extends TestAbstractErrorResultDetails {
  override readonly discriminantTag = ErrorResultDetailsDiscriminantTags.ShortCircuitedError;
  override readonly name = ShortCircuitedErrorResultDetails.name;

  /**
   * @returns true if the object is an instance of `ShortCircuitedErrorResultDetails`.
   */
  static isInstance(object: unknown): object is ShortCircuitedErrorResultDetails {
    return ObjectUtils.isInstanceOf(ShortCircuitedErrorResultDetails, object);
  }

  /**
   * Instantiates a new `ShortCircuitedErrorResultDetails`.
   * @param options The options for the error result details.
   */
  constructor(options: ErrorResultDetailsConstructorOptions) {
    super(options);
  }
}

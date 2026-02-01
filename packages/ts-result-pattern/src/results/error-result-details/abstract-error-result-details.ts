// Types
import type { ErrorResultDetailsDiscriminantTag } from '../error-result-details.types';

/**
 * Interface required for all error result details classes.
 */
export interface AbstractErrorResultDetails {
  /**
   * The discriminant tag of the error result details.
   */
  readonly discriminantTag: ErrorResultDetailsDiscriminantTag;

  /**
   * The name of the error result details.
   */
  readonly name: string;
}

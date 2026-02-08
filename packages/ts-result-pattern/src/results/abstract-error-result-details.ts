/**
 * Interface required for all error result details classes.
 */
export interface AbstractErrorResultDetails {
  /**
   * The discriminant tag of the error result details.
   */
  readonly discriminantTag: PropertyKey;

  /**
   * The name of the error result details.
   */
  readonly name: string;
}

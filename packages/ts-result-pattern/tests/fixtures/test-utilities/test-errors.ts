/**
 * 
 */
export class AssertionFailedError extends Error {
  static isInstance(value: unknown): value is AssertionFailedError {
    return value instanceof AssertionFailedError;
  }
}

// Types
import type { MaybePromise } from "../objects/object.types";
import type { ResultPrimaryDiscriminants } from "./result.types";

// Utilities
import { ObjectUtils } from "../objects/object.utilities";

/**
 * Result-related utility functions.
 */
export abstract class ResultUtils {
  /**
   * Determines if the given value is a synchronous Result (and narrows the type).
   */
  static isSyncResult<TResult extends ResultPrimaryDiscriminants>(
    value: MaybePromise<TResult>
  ): value is TResult {
    return !ObjectUtils.isPromiseLike(value);
  }

  /**
   * Determines if the given value is an AsyncResult (and narrows the type).
   */
  static isAsyncResult<TResult extends ResultPrimaryDiscriminants>(
    value: MaybePromise<TResult>
  ): value is Promise<TResult> {
    return ObjectUtils.isPromiseLike(value);
  }
}

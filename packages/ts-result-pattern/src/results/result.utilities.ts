// Types
import type { MaybePromise } from "../objects/object.types";
import type { AllErrorResultDetails, AsyncResultLike, ResultLike } from "./result.types";

// Error Results
import type { AbstractErrorResultDetails } from "./error-result-details/abstract-error-result-details";

// Utilities
import { ObjectUtils } from "../objects/object.utilities";

/**
 * Result-related utility functions.
 */
export abstract class ResultUtils {
  /**
   * Determines if the given value is a synchronous Result (and narrows the type).
   */
  static isSyncResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    value: MaybePromise<ResultLike<TOkValue, TErrorDetails>>
  ): value is ResultLike<TOkValue, TErrorDetails> {
    return !ObjectUtils.isPromiseLike(value);
  }

  /**
   * Determines if the given value is an AsyncResult (and narrows the type).
   */
  static isAsyncResult<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AllErrorResultDetails>(
    value: MaybePromise<ResultLike<TOkValue, TErrorDetails>>
  ): value is AsyncResultLike<TOkValue, TErrorDetails> {
    return ObjectUtils.isPromiseLike(value);
  }
}

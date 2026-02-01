import { ApiErrorResultDetails } from "./error-result-details/api-error-result-details";
import { CustomErrorResultDetailsDiscriminantTag as MyCustomErrorResultDetailsDiscriminantTag } from './error-result-details.types';
import { StandardCallerContext } from '../logging/logging.types'
/**
 * Augment all the custom Result types.
 */
declare module 'ts-result-pattern/src/results/result.types' {
  /**
   * Augment our custom ErrorResultDetails.
   */
  interface AllCustomErrorResultDetailsMap {
    ApiErrorResultDetails: ApiErrorResultDetails;
  }
}

/**
 * Augment the error result details types.
 */
declare module 'ts-result-pattern/src/results/error-result-details.types' {
  /**
   * Augment our custom ErrorResultDetails discriminant tags.
   */
  interface CustomErrorResultDetailsDiscriminantTagMap extends Record<MyCustomErrorResultDetailsDiscriminantTag, true> {}
}

/**
 * Augment the logging types.
 */
declare module 'ts-result-pattern/src/logging/logging.types' {
  /**
   * Augment the core properties of a log entry.
   */
  interface StandardLogPropertiesCore {
    /**
     * The context of the caller that is logging the entry.
     */
    context?: StandardCallerContext | undefined;

    /**
     * A unique identifier for the error - intended as a support reference identifier.
     */
    errorInstanceId?: string | undefined;

    /**
     * A correlation identifier for the error.
     */
    correlationId?: string | undefined;
  }
}


// /**
//  * Match handlers for all the error details classes.
//  */
// export interface StandardErrorDetailsMatchHandlers<TErrorDetails extends AbstractErrorResultDetails, TErrorReturn> {
//   apiError?: (error: Extract<TErrorDetails, ApiErrorResultDetails>) => TErrorReturn;
// //   assertionFailedError?: (error: Extract<TErrorDetails, AssertionFailedErrorResultDetails>) => TErrorReturn;
// //   technicalError?: (error: Extract<TErrorDetails, TechnicalErrorResultDetails>) => TErrorReturn;
// //   userError?: (error: Extract<TErrorDetails, UserErrorResultDetails>) => TErrorReturn;
// //   shortCircuitedError?: (error: Extract<TErrorDetails, ShortCircuitedErrorResultDetails>) => TErrorReturn;
// };

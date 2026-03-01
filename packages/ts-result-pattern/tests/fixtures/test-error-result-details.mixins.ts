// Types
import type { AbstractErrorResultDetails } from 'ts-result-pattern';
import { ErrorResultDetailsDiscriminantTags, type WithErrorResultDetailsTypeNarrowing } from './test-error-result-details.types';

// Results
import { AbstractResult } from 'ts-result-pattern';
import type { TestErrorResult } from './test-error-result';

// Error Result Details
import { ApiErrorResultDetails } from './test-error-result-details/api-error-result-details';
import { AssertionFailedErrorResultDetails } from './test-error-result-details/assertion-failed-error-result-details';
import { ShortCircuitedErrorResultDetails } from './test-error-result-details/short-circuited-error-result-details';
import { TechnicalErrorResultDetails } from './test-error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from './test-error-result-details/user-error-result-details';
 
type AbstractResultSubset = Pick<AbstractResult, 'isError' | 'errorDetails'>;

type AbstractErrorResultCtor<TErrorDetails extends AbstractErrorResultDetails> =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  abstract new (...args: any[]) => AbstractResultSubset & { errorDetails: TErrorDetails | undefined };

/**
 * Mixin for type narrowing.
 */
export function withErrorResultDetailsTypeNarrowing<
  TErrorDetails extends AbstractErrorResultDetails,
  TBaseClass extends AbstractErrorResultCtor<TErrorDetails>
>(BaseClass: TBaseClass) {
  abstract class WithErrorResultDetailsTypeNarrowingMixin extends BaseClass implements WithErrorResultDetailsTypeNarrowing {
    isApiError(): this is TestErrorResult<ApiErrorResultDetails> {
      return this.isError && this.errorDetails?.discriminantTag === ErrorResultDetailsDiscriminantTags.ApiError;
    }
    isAssertionFailedError(): this is TestErrorResult<AssertionFailedErrorResultDetails> {
      return this.isError && this.errorDetails?.discriminantTag === ErrorResultDetailsDiscriminantTags.AssertionFailedError;
    }
    isTechnicalError(): this is TestErrorResult<TechnicalErrorResultDetails> {
      return this.isError && this.errorDetails?.discriminantTag === ErrorResultDetailsDiscriminantTags.TechnicalError;
    }
    isUserError(): this is TestErrorResult<UserErrorResultDetails> {
      return this.isError && this.errorDetails?.discriminantTag === ErrorResultDetailsDiscriminantTags.UserError;
    }
    isShortCircuitedError(): this is TestErrorResult<ShortCircuitedErrorResultDetails> {
      return this.isError && this.errorDetails?.discriminantTag === ErrorResultDetailsDiscriminantTags.ShortCircuitedError;
    }
  };
  return WithErrorResultDetailsTypeNarrowingMixin;
}
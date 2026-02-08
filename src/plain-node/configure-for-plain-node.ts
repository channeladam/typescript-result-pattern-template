// Types
import type { ErrorCode } from '../results/error-result-details.types';
import type { StandardLogProperties } from '../logging/logging.types';

// Results
import { ResultPatternConfig } from 'ts-result-pattern';
import { CustomResultFactory } from '../results/custom-result-factory';
import { ErrorResult } from '../results/error-result';
import { OkResult } from '../results/ok-result';

/**
 * Configure Result Pattern for plain Node.js usage.
 */
export function configureForPlainNode(): void {
  ResultPatternConfig.configure({
    defaultErrorMessage: 'Sorry, something went wrong.',

    resultConstructors: {
      okResultCtor: OkResult,
      errorResultCtor: ErrorResult,
    },

    catchDefaultHandler: ({ logProperties, errorCode, error }) => {
      return CustomResultFactory.fromErrorObject(
        logProperties as StandardLogProperties,
        errorCode as ErrorCode ?? 'UNEXPECTED',
        error,
      );
    },
  });
}

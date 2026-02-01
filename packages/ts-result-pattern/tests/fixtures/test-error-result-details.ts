import type { AbstractErrorResultDetails } from "src/results/error-result-details/abstract-error-result-details";

/**
 * * Constant values for all the error result details discriminant tags.
 */
export const ErrorResultDetailsDiscriminantTags = {
  ApiError: "ApiError",
  AssertionFailedError: "AssertionFailedError",
  TechnicalError: "TechnicalError",
  UserError: "UserError",
  ShortCircuitedError: "ShortCircuitedError",
} as const;

/**
 * A type for all the error result details discriminant tags.
 */
export type ErrorResultDetailsDiscriminantTag = typeof ErrorResultDetailsDiscriminantTags[keyof typeof ErrorResultDetailsDiscriminantTags];

/**
 * Options for creating an `error result details`.
 */
export type TestErrorResultDetailsOptions = {
  context?: string[] | undefined;
  correlationId?: string | undefined;
  errorInstanceId?: string | undefined;
  errorCode?: string | number | undefined;
  errorMessage?: string | undefined;
};

/**
 * An error result details for an assertion failure.
 */
export class AssertionFailedErrorResultDetails implements AbstractErrorResultDetails {
  readonly discriminantTag: ErrorResultDetailsDiscriminantTag = ErrorResultDetailsDiscriminantTags.AssertionFailedError;
  readonly name = AssertionFailedErrorResultDetails.name;
  readonly context: string[] | undefined;
  readonly correlationId: string | undefined;
  readonly errorInstanceId: string | undefined;
  readonly errorCode: string | number | undefined;
  readonly errorMessage: string | undefined;

  constructor(options: TestErrorResultDetailsOptions) {
    this.context = options.context;
    this.correlationId = options.correlationId;
    this.errorInstanceId = options.errorInstanceId;
    this.errorCode = options.errorCode;
    this.errorMessage = options.errorMessage;
  }
}

/**
 * An error result details for a technical error.
 */
export class TechnicalErrorResultDetails implements AbstractErrorResultDetails {
  readonly discriminantTag: ErrorResultDetailsDiscriminantTag = ErrorResultDetailsDiscriminantTags.TechnicalError;
  readonly name = TechnicalErrorResultDetails.name;
  readonly context: string[] | undefined;
  readonly correlationId: string | undefined;
  readonly errorInstanceId: string | undefined;
  readonly errorCode: string | number | undefined;
  readonly errorMessage: string | undefined;

  constructor(options: TestErrorResultDetailsOptions) {
    this.context = options.context;
    this.correlationId = options.correlationId;
    this.errorInstanceId = options.errorInstanceId;
    this.errorCode = options.errorCode;
    this.errorMessage = options.errorMessage;
  }
}

/**
 * An error result details for a user error.
 */
export class UserErrorResultDetails implements AbstractErrorResultDetails {
  readonly discriminantTag: ErrorResultDetailsDiscriminantTag = ErrorResultDetailsDiscriminantTags.UserError;
  readonly name = UserErrorResultDetails.name;
  readonly context: string[] | undefined;
  readonly correlationId: string | undefined;
  readonly errorInstanceId: string | undefined;
  readonly errorCode: string | number | undefined;
  readonly errorMessage: string | undefined;

  constructor(options: TestErrorResultDetailsOptions) {
    this.context = options.context;
    this.correlationId = options.correlationId;
    this.errorInstanceId = options.errorInstanceId;
    this.errorCode = options.errorCode;
    this.errorMessage = options.errorMessage;
  }
}

/**
 * An error result details for a short-circuited error.
 */
export class ShortCircuitedErrorResultDetails implements AbstractErrorResultDetails {
  readonly discriminantTag: ErrorResultDetailsDiscriminantTag = ErrorResultDetailsDiscriminantTags.ShortCircuitedError;
  readonly name = ShortCircuitedErrorResultDetails.name;
  readonly context: string[] | undefined;
  readonly correlationId: string | undefined;
  readonly errorInstanceId: string | undefined;
  readonly errorCode: string | number | undefined;
  readonly errorMessage: string | undefined;

  constructor(options: TestErrorResultDetailsOptions) {
    this.context = options.context;
    this.correlationId = options.correlationId;
    this.errorInstanceId = options.errorInstanceId;
    this.errorCode = options.errorCode;
    this.errorMessage = options.errorMessage;
  }
}

/**
 * An error result details for an API error.
 */
export class ApiErrorResultDetails  implements AbstractErrorResultDetails {
  readonly discriminantTag: ErrorResultDetailsDiscriminantTag = ErrorResultDetailsDiscriminantTags.ApiError;
  readonly name = ApiErrorResultDetails.name;
  readonly context: string[] | undefined;
  readonly correlationId: string | undefined;
  readonly errorInstanceId: string | undefined;
  readonly errorCode: string | number | undefined;
  readonly errorMessage: string | undefined;

  constructor(options: TestErrorResultDetailsOptions, apiError: { title?: string; detail?: string; instance?: string }) {
    this.context = options.context;
    this.correlationId = options.correlationId;
    this.errorInstanceId = apiError.instance ?? options.errorInstanceId;
    this.errorCode = options.errorCode;
    this.errorMessage = apiError.title ?? apiError.detail ?? options.errorMessage;
  }
}

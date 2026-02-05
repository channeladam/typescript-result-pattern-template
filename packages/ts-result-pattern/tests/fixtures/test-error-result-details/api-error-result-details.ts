// Types
import { TestAbstractErrorResultDetails } from './test-abstract-error-result-details';
import { ErrorResultDetailsDiscriminantTags, type ApiErrorResultConstructorOptions, type ErrorResultDetailsConstructorOptions } from '../test-error-result-details.types';
import type { TestStandardApiErrorResponse } from '../test-utilities/test-api.types';

// Utilities
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';

/**
 * An error result that represents an API error.
 */
export class ApiErrorResultDetails extends TestAbstractErrorResultDetails {
  private _errorResponse: TestStandardApiErrorResponse;

  override readonly discriminantTag = ErrorResultDetailsDiscriminantTags.ApiError;
  override readonly name = ApiErrorResultDetails.name;

  /**
   * The error response.
   */
  get errorResponse(): TestStandardApiErrorResponse {
    return this._errorResponse;
  }

  /**
   * @returns true if the object is an instance of `ApiErrorResultDetails`.
   */
  static isInstance(object: unknown): object is ApiErrorResultDetails {
    return ObjectUtils.isInstanceOf(ApiErrorResultDetails, object);
  }
  
  /**
   * Instantiates a new `ApiErrorResultDetails`.
   * @param options The options for the error result details.
   * @param apiErrorResponse The API error response.
   */
  constructor(options: ApiErrorResultConstructorOptions, apiErrorResponse: TestStandardApiErrorResponse) {
    const constructorOptions: ErrorResultDetailsConstructorOptions = {
      context: options.context,
      errorCode: options.errorCode,
      errorMessage: apiErrorResponse.title ?? apiErrorResponse.detail,
      errorInstanceId: apiErrorResponse.instance,
      correlationId: options.correlationId,
    };
    super(constructorOptions);
    this._errorResponse = apiErrorResponse;
  }
}

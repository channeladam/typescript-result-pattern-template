// Types
import { getDefaultErrorMessage, type AbstractErrorResultDetails } from 'ts-result-pattern';
import { type ErrorCode, type ErrorResultDetailsConstructorOptions, type ErrorResultDetailsDiscriminantTag } from '../test-error-result-details.types';
import type { TestStandardCallerContext } from '../test-utilities/test-logging.types';

// Utilities
import { ObjectUtils } from 'ts-result-pattern/src/objects/object.utilities';
import { TestErrorUtils } from '../test-utilities/test-error.utilities';
import { TestLogMessageUtils } from '../test-utilities/test-log-message.utilities';


/**
 * Abstract base class for all standard error result details classes.
 */
export abstract class TestAbstractErrorResultDetails implements AbstractErrorResultDetails{
  private _context: TestStandardCallerContext | undefined;
  private _errorMessage: string | undefined;  
  private _errorCode: ErrorCode | undefined;
  private _errorInstanceId: string | undefined;
  private _correlationId: string | undefined;

  /**
   * The discriminant tag of the error result details.
   */
  abstract readonly discriminantTag: ErrorResultDetailsDiscriminantTag;

  /**
   * The name of the error result details.
   */
  abstract readonly name: string;

  /**
   * Convert all the values into an ErrorResultDetailsConstructorOptions typed object.
   */
  protected toErrorResultDetailsConstructorOptions(): ErrorResultDetailsConstructorOptions {
    // NOTE: We are intentionally using all the private fields to get the values to be used as constructor options,
    //       as we don't want to touch any getters that may return default values or trigger side effects.
    return {
      context: this._context,
      errorCode: this._errorCode,
      errorMessage: this._errorMessage,
      errorInstanceId: this._errorInstanceId,
      correlationId: this._correlationId,
    }
  }

  /**
   * The caller context in which the error happened.
   */
  get context(): TestStandardCallerContext | undefined {
    return this._context;
  }

  /**
   * A code that represents the error.
   */
  get errorCode(): ErrorCode | undefined {
    return this._errorCode;
  }

  /**
   * The human-readable description of the error.
   */
  get errorMessage(): string {
    return this._errorMessage ?? getDefaultErrorMessage();
  }

  /**
   * A unique identifier for the error - intended as a support reference identifier.
   */
  get errorInstanceId(): string | undefined {
    // Lazily create the error instance ID if it hasn't been created yet for performance reasons - to avoid generating when it is not needed.
    if (ObjectUtils.isNullOrUndefined(this._errorInstanceId)) {
      this._errorInstanceId = TestErrorUtils.createErrorInstanceId();
    }
    return this._errorInstanceId;
  }

  /**
   * A correlation identifier for the error.
   */
  get correlationId(): string | undefined {
    return this._correlationId;
  }

  /**
   * Instantiates a new `AbstractStandardErrorResult`.
   * @param options The options for the error result.
   */
  constructor(options: ErrorResultDetailsConstructorOptions) {
    this._context = options.context;
    this._errorCode = options.errorCode;
    this._errorMessage = options.errorMessage;
    this._errorInstanceId = options.errorInstanceId;
    this._correlationId = options.correlationId;
  }

  /**
   * Formats the error result error details into a string.
   */
  formatErrorResult(): string {
    const formattedContext = TestLogMessageUtils.formatStandardCallerContext(this.context);
    const errorCode = ObjectUtils.isNullOrUndefined(this.errorCode) ? '' : String(this.errorCode);
    const errorMessage = ObjectUtils.isNullOrUndefined(this.errorMessage) ? '' : String(this.errorMessage);
    return `${formattedContext} - ${errorCode} - ${errorMessage}`;
  }

  /**
   * Convert the error result details into a JSON object.
   * NOTE: JSON.stringify() calls this method.
   */
  toJSON(): Record<string, unknown> {
    // NOTE: We are intentionally using all the getters to get the values to be used for serialization,
    //       as we want to ensure that all values are serialized as if all getters were used.
    return { 
      context: this.context,
      errorCode: this.errorCode,
      errorMessage: this.errorMessage,
      errorInstanceId: this.errorInstanceId,
      correlationId: this.correlationId
    };
  }
}

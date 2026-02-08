// Types
import type { ErrorMessageOrObject } from './error.types';
import type { NotError } from 'ts-result-pattern/src/objects/object.types';
import type { LogPropertiesObject } from 'ts-result-pattern/src/results/result.types';

// Errors
import { AssertionFailedError } from './assertion-failed-error';

// Utilities
import { ErrorUtils } from './error.utilities';
import { LOG } from '../logging/logging.utilities';
import { LogMessageUtils } from '../logging/log-message.utilities';

/**
 * Error-related utility functions.
 * Customize this class to add your own error utilities.
 */
export abstract class LogThrow {
  /**
   * Formats a message for an error.
   */
  static formatMessage(context: string | LogPropertiesObject, technicalMessage: unknown, optionalParams: unknown[]) {
    const formattedContext = LogMessageUtils.formatLogPropertiesCallerContext(context);
    let formattedMessage = ErrorUtils.toErrorString(`${formattedContext} - ${technicalMessage}`);
    if (optionalParams?.length > 0) {
      formattedMessage += ` - ${ErrorUtils.toErrorString(optionalParams)}`;
    }
    return formattedMessage;
  }

  /**
   * Throws an error with the given technical message (and logs it). Never returns.
   * NOTE: putting this function inside a class/object (unless it is static) prevents Typescript from truly understanding the control flow and that it does not return (as per the `never` return type).
   *       That is why it is static in this utility class.
   *
   * @throws {AssertionFailedError}
   */
  static assertionFailedError(
    context: string | LogPropertiesObject,
    technicalMessage?: ErrorMessageOrObject,
    ...optionalParams: NotError<unknown>[]
  ): never {
    // LOG the technical error (to a logging service for monitoring by a support team)
    LOG.assertionFailed(context, technicalMessage, ...optionalParams);

    // throw
    let formattedMessage = LogThrow.formatMessage(context, technicalMessage, optionalParams);
    throw new AssertionFailedError(formattedMessage);
  }

  // /**
  //  * Throws a blah error...
  //  */
  // static myBlahError(
  //   context: string | StandardLogPropertiesCore,
  //   message?: ErrorMessageOrObject,
  //   ...optionalParams: NotError<unknown>[]
  // ): never {
  //   LOG.blah(context, message, ...optionalParams);
  //   ...
  //   throw new MyBlahError(formattedMessage);
  // } 
}
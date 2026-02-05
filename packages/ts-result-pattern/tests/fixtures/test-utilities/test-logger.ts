// Types
import type { Logger, TestStandardLogProperties } from "./test-logging.types";
import type { NotError } from "ts-result-pattern/src/objects/object.types";
import type { TestStandardApiErrorResponse } from "./test-api.types";

// Utilities
import type { ErrorMessageOrObject } from "ts-result-pattern";
import { StringUtils } from "ts-result-pattern/src/strings/string.utilities";
import { TestLogMessageUtils } from "./test-log-message.utilities";
import { TestErrorUtils } from "./test-error.utilities";

/**
 * A class used to log messages to the console.
 */
export class TestLogger implements Logger {
  /**
   *
   */
  log(context: string | TestStandardLogProperties, message?: string | NotError<Record<string, unknown>> | unknown, ...optionalParams: unknown[]): void {
    this._logCore('LOG', context, message, ...optionalParams);
  }

  /**
   *
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  logRaw(...data: any[]): void {
    console.log(...data);
  }

  /**
   *
   */
  start(context: string | TestStandardLogProperties, message?: string, ...optionalParams: NotError<unknown>[]): void {
    this._infoCore('START', context, message, ...optionalParams);
  }

  /**
   *
   */
  end(context: string | TestStandardLogProperties, message?: string, ...optionalParams: NotError<unknown>[]): void {
    this._infoCore('END', context, message, ...optionalParams);
  }

  /**
   *
   */
  effect(context: string | TestStandardLogProperties, message?: string, ...optionalParams: NotError<unknown>[]): void {
    this._infoCore('EFFECT', context, message, ...optionalParams);
  }

  /**
   *
   */
  eventHandler(context: string | TestStandardLogProperties, message?: string, ...optionalParams: NotError<unknown>[]): void {
    this._infoCore('EVENT_HANDLER', context, message, ...optionalParams);
  }

  /**
   *
   */
  debug(context: string | TestStandardLogProperties, message?: string | NotError<Record<string, unknown>> | unknown, ...optionalParams: NotError<unknown>[]): void {
    this._debugCore('DEBUG', context, message, ...optionalParams);
  }

  /**
   *
   */
  success(context: string | TestStandardLogProperties, message?: string | NotError<Record<string, unknown>> | unknown, ...optionalParams: NotError<unknown>[]): void {
    this._infoCore('SUCCESS', context, message, ...optionalParams);
  }

  /**
   *
   */
  info(context: string | TestStandardLogProperties, message?: string | NotError<Record<string, unknown>> | unknown, ...optionalParams: NotError<unknown>[]): void {
    this._infoCore('INFO', context, message, ...optionalParams);
  }

  /**
   *
   */
  warn(context: string | TestStandardLogProperties, message?: string | NotError<Record<string, unknown>> | unknown, ...optionalParams: NotError<unknown>[]): void {
    this._warnCore('WARN', context, message, ...optionalParams);
  }

  /**
   *
   */
  error(context: string | TestStandardLogProperties, message?: string | Error | NotError<Record<string, unknown>> | unknown | undefined, ...optionalParams: NotError<unknown>[]): void {
    this._errorCore('ERROR', context, message, ...optionalParams);
  }

  /**
   *
   */
  technicalError(context: string | TestStandardLogProperties, message: string | Error | NotError<Record<string, unknown>> | unknown | undefined, ...optionalParams: NotError<unknown>[]): void {
    this._errorCore('TECHNICAL_ERROR', context, message, ...optionalParams);
  }

  /**
   *
   */
  apiError(context: string | TestStandardLogProperties, errorDetails: TestStandardApiErrorResponse, ...optionalParams: NotError<unknown>[]): void {
    this._errorCore('API_ERROR', context, errorDetails, ...optionalParams);
  }

  /**
   *
   */
  assertionFailed(context: string | TestStandardLogProperties, message: string | Error | NotError<Record<string, unknown>> | unknown | undefined, ...optionalParams: NotError<unknown>[]): void {
    this._errorCore('ASSERTION_FAILED', context, message, ...optionalParams);
  }

  /**
   *
   */
  private _logCore(
    prefixText: string,
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | NotError<unknown> | undefined,
    ...optionalParams: NotError<unknown>[]
  ): void {
    console.log(this._formatLogMessage(prefixText, context, message), ...optionalParams);
  }

  /**
   *
   */
  private _debugCore(
    prefixText: string,
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | NotError<unknown> | undefined,
    ...optionalParams: NotError<unknown>[]
  ): void {
    console.debug(this._formatLogMessage(prefixText, context, message), ...optionalParams);
  }

  /**
   *
   */
  private _infoCore(
    prefixText: string,
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | NotError<unknown> | undefined,
    ...optionalParams: NotError<unknown>[]
  ): void {
    console.info(this._formatLogMessage(prefixText, context, message), ...optionalParams);
  }

  /**
   *
   */
  private _warnCore(
    prefixText: string,
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | NotError<unknown> | undefined,
    ...optionalParams: NotError<unknown>[]
  ): void {
    console.warn(this._formatLogMessage(prefixText, context, message), ...optionalParams);
  }

  /**
   *
   */
  private _errorCore(prefixText: string, context: string | TestStandardLogProperties, message?: ErrorMessageOrObject, ...optionalParams: NotError<unknown>[]): void {
    console.error(this._formatLogMessage(prefixText, context, message), ...optionalParams);
  }

  /**
   * Formats a log message into a single string.
   */
  private _formatLogMessage(prefixText: string, context: string | TestStandardLogProperties, message?: ErrorMessageOrObject): string {
    const timePrefix = new Date().toISOString();
    const formattedContext = TestLogMessageUtils.formatLogPropertiesCallerContext(context);
    let formatted = `${timePrefix} ${prefixText}: ${formattedContext}`;

    if (!StringUtils.isString(context)) {
      if (context.correlationId) {
        formatted += ` - CorrelationId: ${context.correlationId}`;
      }
      if (context.errorInstanceId) {
        formatted += ` - ErrorInstanceId: ${context.errorInstanceId}`;
      }
    }

    if (!message || StringUtils.isString(message)) {
      formatted += (message ? ` - ${message}` : '');
    } else {
      formatted += TestErrorUtils.toErrorString(message);
    }

    return formatted;
  }
}

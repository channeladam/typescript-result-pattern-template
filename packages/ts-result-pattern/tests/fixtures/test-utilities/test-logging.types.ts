import type { NotError } from "ts-result-pattern/src/objects/object.types";
import type { TestStandardApiErrorResponse } from "./test-api.types";
import type { LogPropertiesObject } from "ts-result-pattern";

/**
 * An array of strings that represent the context of the caller.
 */
export type TestStandardCallerContext = Array<string>;

/**
 * The shape of the standard log properties to use for all log entries in your application.
 */
export type TestStandardLogProperties = LogPropertiesObject & {
  context?: TestStandardCallerContext | undefined;
  correlationId?: string | undefined;
  errorInstanceId?: string | undefined;
};

/**
 * An interface that defines the methods of a logger.
 */
export interface Logger {
  log(
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  logRaw(): void;

  start(context: string | TestStandardLogProperties, message?: string): void;

  end(context: string | TestStandardLogProperties, message?: string): void;

  effect(context: string | TestStandardLogProperties, message?: string): void;

  eventHandler(context: string | TestStandardLogProperties, message?: string): void;

  debug(
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  success(
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  info(
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  warn(
    context: string | TestStandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  error(
    context: string | TestStandardLogProperties,
    message?: string | Error | NotError<Record<string, unknown>> | unknown | undefined
  ): void;

  technicalError(
    context: string | TestStandardLogProperties,
    message: string | Error | NotError<Record<string, unknown>> | unknown | undefined
  ): void;

  apiError(
    context: string | TestStandardLogProperties,
    errorDetails: TestStandardApiErrorResponse
  ): void;

  assertionFailed(
    context: string | TestStandardLogProperties,
    message: string | Error | NotError<Record<string, unknown>> | unknown | undefined
  ): void;
}

import type { NotError } from "ts-result-pattern/src/objects/object.types";
import type { StandardApiErrorResponse } from "../apis/api.types";

/**
 * An array of strings that represent the context of the caller.
 */
export type StandardCallerContext = Array<string>;

/**
 * The shape of the standard log properties to use for all log entries in your application.
 */
export type StandardLogProperties = {
  context?: StandardCallerContext | undefined;
  correlationId?: string | undefined;
  errorInstanceId?: string | undefined;
};

/**
 * An interface that defines the methods of a logger.
 */
export interface Logger {
  log(
    context: string | StandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  logRaw(): void;

  start(context: string | StandardLogProperties, message?: string): void;

  end(context: string | StandardLogProperties, message?: string): void;

  effect(context: string | StandardLogProperties, message?: string): void;

  eventHandler(context: string | StandardLogProperties, message?: string): void;

  debug(
    context: string | StandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  success(
    context: string | StandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  info(
    context: string | StandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  warn(
    context: string | StandardLogProperties,
    message?: string | NotError<Record<string, unknown>> | unknown
  ): void;

  error(
    context: string | StandardLogProperties,
    message?: string | Error | NotError<Record<string, unknown>> | unknown | undefined
  ): void;

  technicalError(
    context: string | StandardLogProperties,
    message: string | Error | NotError<Record<string, unknown>> | unknown | undefined
  ): void;

  apiError(
    context: string | StandardLogProperties,
    errorDetails: StandardApiErrorResponse
  ): void;

  assertionFailed(
    context: string | StandardLogProperties,
    message: string | Error | NotError<Record<string, unknown>> | unknown | undefined
  ): void;
}

import type { NotError } from "ts-result-pattern/src/objects/object.types";

/**
 * A type that can be used to represent an error message.
 */
export type ErrorMessage = string | Error | NotError<Record<string, unknown>> | unknown | undefined;

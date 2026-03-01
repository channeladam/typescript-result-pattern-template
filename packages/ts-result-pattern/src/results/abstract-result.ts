// Types
import type { AbstractErrorResultDetails } from "./abstract-error-result-details";
import type { Constructor } from "../objects/object.types";
import type { ResultDiscriminantTag } from "./result.types";

// Results (import types only to avoid circular dependencies)
import type { AbstractErrorResult } from "./abstract-error-result";

// Utilities
import { ObjectUtils } from "../objects/object.utilities";

type ErrorResultDetailsConstructor<TMakesErrorDetails extends AbstractErrorResultDetails> = Constructor<TMakesErrorDetails>;

/**
 * Abstract base class for all results.
 */
export abstract class AbstractResult {
  abstract readonly discriminantTag: ResultDiscriminantTag;
  abstract readonly name: string;
  abstract readonly isError: boolean;
  abstract readonly isOk: boolean;
  abstract readonly errorDetails: AbstractErrorResultDetails | undefined;

  /**
   * @returns true if this result is an error result with the given error details constructor.
   */
  isErrorDetailsInstanceOf<TErrorDetails extends AbstractErrorResultDetails>(
    ctor: ErrorResultDetailsConstructor<TErrorDetails>
  ): this is AbstractErrorResult<TErrorDetails> {
    return this.isError && ObjectUtils.isInstanceOf(ctor, this.errorDetails);
  }
}

// Types
import type { CatchDefaultHandler, ResultConstructors, ResultPatternOptions } from "./result-pattern-config.types";
import type { ConcreteConstructor } from "src/objects/object.types";

// Results
import type { AbstractErrorResult } from "src/results/abstract-error-result";
import type { AbstractErrorResultDetails } from "src/results/abstract-error-result-details";
import type { AbstractOkResult } from "src/results/abstract-ok-result";

/**
 * Internal state for configuration.
 */
const configurationState: {
  defaultErrorMessage: string;
  resultConstructors: ResultConstructors<unknown, AbstractErrorResultDetails>;
  catchDefaultHandler: CatchDefaultHandler;
} = {
  defaultErrorMessage: 'Sorry, something went wrong.',
  resultConstructors: {
    // These defaults MUST BE overwritten by ResultPatternConfig.configure() from the consumer (outside the package).
    okResultCtor: undefined as unknown as ConcreteConstructor<AbstractOkResult<unknown, AbstractErrorResultDetails>>,
    errorResultCtor: undefined as unknown as ConcreteConstructor<AbstractErrorResult<AbstractErrorResultDetails>>,
  },
  catchDefaultHandler: undefined as unknown as CatchDefaultHandler,
};

/**
 * Configuration-related functions.
 */
export abstract class ResultPatternConfig {
  /**
   * Apply options in a single call (useful for bootstrapping in Nest or plain Node).
   */
  static configure<TOkValue, TErrorDetails extends AbstractErrorResultDetails>(options: ResultPatternOptions<TOkValue, TErrorDetails>): void {
    if (options.defaultErrorMessage) {
      ResultPatternConfig.setDefaultErrorMessage(options.defaultErrorMessage);
    }
    if (options.resultConstructors) {
      ResultPatternConfig.setResultConstructors(options.resultConstructors);
    }
    if (options.catchDefaultHandler) {
      ResultPatternConfig.setCatchDefaultHandler(options.catchDefaultHandler);
    }
  }

  /**
   * Resolve the default fallback error message.
   */
  static getDefaultErrorMessage(): string {
    return configurationState.defaultErrorMessage;
  }

  /**
   * Override the default fallback error message.
   */
  static setDefaultErrorMessage(message: string): void {
    configurationState.defaultErrorMessage = message;
  }

  /**
   * Resolve the constructors configured for Result types.
   */
  static getResultConstructors(): ResultConstructors {
    return configurationState.resultConstructors;
  }

  /**
   * Inject constructors for Result types used within the package.
   */
  static setResultConstructors(constructors: Partial<ResultConstructors>): void {
    configurationState.resultConstructors = {
      ...configurationState.resultConstructors,
      ...constructors,
    };
  }

  /**
   * Resolve the catch-default handler.
   */
  static getCatchDefaultHandler(): CatchDefaultHandler {
    return configurationState.catchDefaultHandler;
  }

  /**
   * Inject a handler used by catch-default flows to build an ErrorResult.
   */
  static setCatchDefaultHandler(handler: CatchDefaultHandler): void {
    configurationState.catchDefaultHandler = handler;
  }
}
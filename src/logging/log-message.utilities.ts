// Types
import type { StandardCallerContext, StandardLogPropertiesCore } from "./logging.types";

// Utilities
import { StringUtils } from "../string.utilities";

/**
 * Log Message-related utilities.
 */
export abstract class LogMessageUtils {
  /**
   * Formats a caller context (as a string or from a StandardLogPropertiesCore object) into a string.
   */
  static formatLogPropertiesCallerContext(contextStringOrObject: string | StandardLogPropertiesCore) {
    if (StringUtils.isString(contextStringOrObject)) {
      return contextStringOrObject;
    }
    return LogMessageUtils.formatStandardCallerContext(contextStringOrObject.context);
  }

  /**
   * Formats a caller context object into a string.
   */
  static formatStandardCallerContext(callerContext: StandardCallerContext | undefined): string {
    if (!callerContext || callerContext.length === 0) {
      return 'UNKNOWN CONTEXT';
    }
    return callerContext.join('.');
  }
}
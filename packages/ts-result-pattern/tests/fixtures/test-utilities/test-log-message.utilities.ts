// Types
import type { TestStandardCallerContext, TestStandardLogProperties } from "./test-logging.types";

// Utilities
import { StringUtils } from "ts-result-pattern/src/strings/string.utilities";

/**
 * Log Message-related utilities.
 */
export abstract class TestLogMessageUtils {
  /**
   * Formats a caller context (as a string or from a StandardLogPropertiesCore object) into a string.
   */
  static formatLogPropertiesCallerContext(contextStringOrObject: string | TestStandardLogProperties) {
    if (StringUtils.isString(contextStringOrObject)) {
      return contextStringOrObject;
    }
    return TestLogMessageUtils.formatStandardCallerContext(contextStringOrObject.context);
  }

  /**
   * Formats a caller context object into a string.
   */
  static formatStandardCallerContext(callerContext: TestStandardCallerContext | undefined): string {
    if (!callerContext || callerContext.length === 0) {
      return 'UNKNOWN CONTEXT';
    }
    return callerContext.join('.');
  }
}
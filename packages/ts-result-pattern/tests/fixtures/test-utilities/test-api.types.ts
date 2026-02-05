/**
 * The standard API error response type to use for all API responses in your application.
 * Customize this as necessary for your application.
 */
export type TestStandardApiErrorResponse = {
  instance?: string;
  title?: string;
  detail?: string;
  status?: number;
}

# Typescript Result Pattern

## Overview

A Result Pattern implementation for TypeScript, using discriminated unions of `OkResult`/`ErrorResult` and discriminated unions of error-details class instances.

This repo provides a `Result` implementation intended as a template to be copied and modified to suit your needs.

In this template, `Result` is an alias for the `ResultFactory` (so `Result.ok(...)`, `Result.tryCatchDefault(...)`, etc. are factory helpers).

The core types are:

- **`Result<TOk, TErrorDetails>`**
- **`AsyncResult<TOk, TErrorDetails>`** (alias for `Promise<Result<...>>`)
- **`ResultLikePromise<TOk, TErrorDetails>`** (a `Promise` subclass that resolves to a `Result<...>` and supports fluent chaining)

The concrete runtime classes are:

- **`OkResult<TOk>`**
- **`ErrorResult<TErrorDetails>`**

## Example Usage (as a package)

Use the barrel at `src/package` for both plain Node and Nest.js setups.

```ts
// Plain Node/TS
import { Result, ResultLikePromise, configureResultPattern, setErrorHandler } from "./src/package";

configureResultPattern({
  defaultErrorMessage: "Something went wrong. Please retry.",
  errorHandlers: {
    MyCustomError: (details) => {
      // custom handling
      return { handled: true };
    },
  },
});
```

### Nest.js bootstrapping

```ts
import { Module } from '@nestjs/common';
import { ResultPatternModule } from './src/package';

@Module({
  imports: [
    ResultPatternModule.forRoot({
      defaultErrorMessage: 'Sorry, this did not work',
      errorHandlers: {
        MyCustomError: (details) => ({ handled: true }),
      },
      global: true,
    }),
  ],
})
export class AppModule {}
```

`ResultPatternModule.forRootAsync` is also available with `useFactory`/`inject` to pull settings from Nest Config.

### Custom error details (typing)

Augment `AllCustomErrorResultDetailsMap` and `CustomErrorResultDetailsDiscriminantTagMap` to add your own discriminant tag and detail class.

```ts
import { AbstractErrorResultDetails } from './src/package';

export class MyCustomErrorResultDetails extends AbstractErrorResultDetails {
  readonly discriminantTag = 'MyCustomError' as const;
  readonly name = 'MyCustomErrorResultDetails';
}

declare module './src/results/result.types' {
  interface AllCustomErrorResultDetailsMap {
    MyCustomError: MyCustomErrorResultDetails;
  }
}

declare module './src/results/error-result-details.types' {
  interface CustomErrorResultDetailsDiscriminantTagMap {
    MyCustomError: true;
  }
}
```

Register a handler for that discriminant tag via `setErrorHandler('MyCustomError', handler)` or the `errorHandlers` map in `configureResultPattern` / `ResultPatternModule` options.

### Building/publishing

This repo now emits declarations and JS to `dist` using `tsconfig.build.json`:

```bash
npm run build   # outputs dist/package with index.js/index.d.ts
```

`package.json` points `main` and `types` at the barrel output (`dist/package/index.js` / `.d.ts`), and `files` includes `dist` for publishing.

## Creating Results (Result)

### Ok results

```ts
import { Result } from "./src/results/result.types";

const okResult = Result.ok({ id: "123" });
const okVoidResult = Result.ok(); // singleton ok for undefined
const okAlsoVoid = Result.ok(undefined); // same singleton instance
```

### Error results (all factory methods)

Most error-factory methods expect `options` shaped like `StandardLogProperties` (commonly `{ context: string[] }`).

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

enum MyErrorCode {
  Invalid = 'Invalid',
  ParseFailed = 'ParseFailed',
  LoadFailed = 'LoadFailed',
  ApiError = 'ApiError',
}

const MyErrorCodes = {
  Invalid: 'Invalid',
  ParseFailed: 'ParseFailed',
  LoadFailed: 'LoadFailed',
  ApiError: 'ApiError',
  UserRateLimited: 1001,
} as const;

const logProperties: StandardLogProperties = {
  context: ["MyDomain", "MyApp", "MyService", "myMethod"],
  correlationId: "corr-123",
  errorInstanceId: "err-456",
};

// Assertion / guard failures
const assertionFailed = Result.assertionFailedError(logProperties, MyErrorCode.Invalid, "someId is undefined");

// Technical errors (unexpected failures)
const technical = Result.technicalError(logProperties, MyErrorCodes.ParseFailed, new Error("boom"));

// User-facing errors (typically non-exceptional)
const user = Result.userError(logProperties, MyErrorCodes.UserRateLimited, "Please check your input");

// Short-circuit errors (used to intentionally abort a flow)
const shortCircuit = Result.shortCircuitedError(logProperties, MyErrorCodes.Invalid, "Aborted");
```

### API errors

`apiErrorNoLog` never logs. `apiError` logs by default (unless `options.log === false`).

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

const logProperties: StandardLogProperties = {
  context: ["MyService", "fetchSomething"],
};

const apiErrorResponse = {
  type: "https://example.com/problem",
  title: "Bad Request",
  status: 400,
  detail: "Invalid input",
  instance: "trace-123",
};

const apiErrorNoLog = Result.apiErrorNoLog(logProperties, apiErrorResponse);
const apiErrorWithLogging = Result.apiError({ ...logProperties, log: true, errorCode: MyErrorCode.ApiError }, apiErrorResponse);
```

### Try/catch helpers

Use these when you need to convert thrown exceptions into results.

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

const logProperties: StandardLogProperties = {
  context: ["MyService", "parse"],
  correlationId: "corr-1",
};

// Default behavior: exceptions are converted via Result.fromErrorObject(logProperties, err)
const r1 = Result.tryCatchDefault(logProperties, () => JSON.parse("{\"x\":1}"));

const r2 = await Result.tryCatchDefault(logProperties, async () => {
  const value = await Promise.resolve({ id: "123" });
  return value;
});

// Custom behavior: provide an error result factory (logging should be done in your error result factory)
const r3 = Result.tryCatch(
  () => JSON.parse("{\"x\":1}"),
  (err) => Result.technicalError(logProperties, MyErrorCodes.ParseFailed, err),
);

const r4 = await Result.tryCatch(
  async () => Promise.resolve({ id: "123" }),
  (err) => Result.technicalError(logProperties, MyErrorCode.LoadFailed, err),
);
```

### Wrap helpers

Use these when you want to wrap an existing function so that callers receive a `Result` instead of needing their own try/catch.

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

const logProperties: StandardLogProperties = {
  context: ["MyService", "parse"],
  correlationId: "corr-1",
};

const safeParseJson = Result.wrapDefault(logProperties, (input: string) => JSON.parse(input) as unknown);
const r1 = safeParseJson("{\"x\":1}");

const safeFetchUser = Result.wrapDefault(logProperties, async (id: string) => {
  if (!id) {
    throw new Error("id required");
  }
  return Promise.resolve({ id });
});
const r2 = await safeFetchUser("123");

const parseJsonWithCustomError = Result.wrap(
  (input: string) => JSON.parse(input) as unknown,
  (err) => Result.technicalError(logProperties, MyErrorCodes.ParseFailed, err),
);
const r3 = parseJsonWithCustomError("{\"x\":1}");

const fetchUserWithCustomError = Result.wrap(
  async (id: string) => Promise.resolve({ id }),
  (err) => Result.technicalError(logProperties, MyErrorCodes.LoadFailed, err),
);
const r4 = await fetchUserWithCustomError("123");
```

### Convert unknown error objects

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

const logProperties: StandardLogProperties = {
  context: ["MyService", "handler"],
  correlationId: "corr-1",
};

try {
  throw new Error("boom");
} catch (err: unknown) {
  const result = Result.fromErrorObject(logProperties, err);
}
```

## Destructuring Result functions

If you prefer calling functions directly instead of `Result.xxx`, you can destructure from `Result`.

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

const {
  ok,
  apiError,
  apiErrorNoLog,
  assertionFailedError,
  technicalError,
  userError,
  shortCircuitedError,
  fromErrorObject,
  tryCatch,
  tryCatchDefault,
  wrap,
  wrapDefault,
  all,
  partition
} = Result;

const logProperties: StandardLogProperties = {
  context: ["MyService", "myMethod"],
};

const success = ok({ id: "123" });
const failure = technicalError(logProperties, MyErrorCodes.ParseFailed, "Something failed");

const fromTryCatch = tryCatch(
  () => 10 / 2,
  (err) => technicalError(logProperties, MyErrorCodes.ParseFailed, err),
);

const fromTryCatchAsync = await tryCatch(
  async () => 10 / 2,
  (err) => technicalError(logProperties, MyErrorCode.LoadFailed, err),
);

const fromUnknown = fromErrorObject(logProperties, new Error("boom"));

const apiErrorNoLogging = apiErrorNoLog(logProperties, {
  type: "https://example.com/problem",
  title: "Bad Request",
  status: 400,
  detail: "Invalid input",
  instance: "trace-123",
});

const apiErrorWithLogging = apiError({ ...logProperties, log: true, errorCode: MyErrorCodes.ApiError }, apiErrorNoLogging.errorDetails.errorResponse);
```

## Operations on a Result

All operations below are available on both `OkResult` and `ErrorResult` via the `ResultOperations` interface.

Async variants are created by passing async callbacks into the same methods (for example `mapNoCatch`), which return a `ResultLikePromise` that you can keep chaining.

### `foldNoCatch(onOk, onError)`

```ts
import { Result } from "./src/results/result.types";

function handle(result: Result<number>) {
  return result.foldNoCatch(
    (value) => `ok: ${value}`,
    (error) => `error: ${String(error.errorMessage ?? error)}`,
  );
}
```

### `foldCatchDefault(logProperties, onOk, onError)`

Use this when you want *exceptions thrown inside `onOk`* to be caught and converted into a `TechnicalErrorResult`.

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function handleWithDefaultCatch(result: Result<number>) {
  const logProperties: StandardLogProperties = {
    context: ["handleWithDefaultCatch"],
  };
  return result.foldCatchDefault(
    logProperties,
    (value) => {
      if (value === 0) {
        throw new Error("boom");
      }
      return `ok: ${value}`;
    },
    (error) => `error: ${String(error.errorMessage ?? error)}`,
  );
}
```

### `foldCatch(onOk, onOkErrorResultFactory, onError)`

Use this when you want exceptions thrown inside `onOk` to be converted into a custom error result.

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function handleWithCustomCatch(result: Result<number>) {
  const logProperties: StandardLogProperties = {
    context: ["handleWithCustomCatch"],
  };
  return result.foldCatch(
    (value) => value + 1,
    (err) => Result.userError({ ...logProperties, log: false }, MyErrorCode.Invalid, String(err)),
    () => 0,
  );
}
```

### `matchNoCatch({ ok, error })`

```ts
import { Result } from "./src/results/result.types";

function handle(result: Result<number>) {
  return result.matchNoCatch({
    ok: (value) => `ok: ${value}`,
    error: (error) => `error: ${String(error.errorMessage ?? error)}`,
  });
}
```

### `match({ ok, technicalError, error })`

Use this when you want a named-parameter alternative to `foldNoCatch`, but you also want to handle specific standard error types without doing manual type-guards.

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function handleWithSpecificErrorHandler(result: Result<number>) {
  const logProperties: StandardLogProperties = {
    context: ["handleWithSpecificErrorHandler"],
  };

  return result.matchNoCatch({
    ok: (value) => `ok: ${value}`,
    technicalError: (error) => {
      return `technical-error: ${error.formatErrorResult()}`;
    },
    error: (error) => {
      return `generic-error: ${error.formatErrorResult()}`;
    },
  });
}
```

### `matchCatchDefault(logProperties, { ok, error })`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function handleWithDefaultCatch(result: Result<number>) {
  const logProperties: StandardLogProperties = {
    context: ["handleWithDefaultCatch"],
  };

  return result.matchCatchDefault(logProperties, {
    ok: (value) => {
      if (value === 0) {
        throw new Error("boom");
      }
      return `ok: ${value}`;
    },
    error: (error) => `error: ${String(error.errorMessage ?? error)}`,
  });
}
```

### `matchCatch({ ok, okErrorResultFactory, error })`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function handleWithCustomCatch(result: Result<number>) {
  const logProperties: StandardLogProperties = {
    context: ["handleWithCustomCatch"],
  };

  return result.matchCatch({
    ok: (value) => value + 1,
    okErrorResultFactory: (err) => Result.userError({ ...logProperties, log: false }, "Invalid", String(err)),
    error: () => 0,
  });
}
```

### `valueOrThrow(errorFactory)`

```ts
import { Result } from "./src/results/result.types";

function mustBeOk(result: Result<number>) {
  return result.valueOrThrow((errorDetails) => new Error(String(errorDetails.errorMessage))) + 1;
}
```

### `valueOrThrow(errorFactory)` (with formatted error)

```ts
import { Result } from "./src/results/result.types";

function mustBeOkWithCustomError(result: Result<number>) {
  return result.valueOrThrow((errorDetails) => new Error(errorDetails.formatErrorResult())) + 1;
}
```

### `valueOrNull()` / `valueOrUndefined()` / `valueOrDefault(defaultValue)` / `valueOrElse(onError)`

```ts
import { Result } from "./src/results/result.types";

function getOrDefault(result: Result<number>) {
  return result.valueOrDefault(0);
}

function getOrElse(result: Result<number>) {
  return result.valueOrElse(() => 0);
}
```

### `errorDetailsOrNull()` / `errorDetailsOrUndefined()` / `errorDetailsOrDefault(defaultValue)` / `errorDetailsOrElse(onOk)`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function errorOrFallbackMessage(result: Result<number>) {
  const logProperties: StandardLogProperties = {
    context: ["fallback"],
  };
  return result
    .errorDetailsOrElse(() => Result.userError({ ...logProperties, log: false }, undefined, "no error").errorDetails)
    .errorMessage;
}
```

### `errorDetailsOrThrow(errorFactory)`

```ts
import { Result } from "./src/results/result.types";

function mustBeError(result: Result<number>) {
  return result.errorDetailsOrThrow(() => new Error("Expected error"));
}
```

### `toTuple()`

```ts
import { Result } from "./src/results/result.types";

function toTuple(result: Result<number>) {
  const [value, errorDetails] = result.toTuple();
  return { value, errorDetails };
}
```

## If / then style branching

The simplest "if/then" style is branching using the discriminants `isOk` / `isError`.

```ts
import { Result } from "./src/results/result.types";

function toMessage(result: Result<{ name: string }>) {
  if (result.isError) {
    return `failed: ${String(result.errorDetails.errorMessage)}`;
  }

  return `hello ${result.value.name}`;
}
```

```ts
import { Result } from "./src/results/result.types";

function toUppercaseIfOk(result: Result<string>) {
  if (result.isOk) {
    return result.value.toUpperCase();
  }

  return `failed: ${String(result.errorDetails.errorMessage)}`;
}
```

### Error type-guards

All results share helper type-guard functions (useful for narrowing `errorDetails`).

```ts
import { Result } from "./src/results/result.types";

function handleErrorVariants(result: Result<unknown>) {
  if (result.isApiError()) {
    // result.errorDetails is ApiErrorResultDetails
    return result.errorDetails.errorResponse.instance;
  }

  if (result.isAssertionFailedError()) {
    return result.errorDetails.errorMessage;
  }

  if (result.isTechnicalError()) {
    return result.errorDetails.errorMessage;
  }

  if (result.isUserError()) {
    return result.errorDetails.errorMessage;
  }

  if (result.isShortCircuitedError()) {
    return result.errorDetails.errorMessage;
  }

  if (result.isError) {
    return String(result.errorDetails);
  }

  return "ok";
}
```

Alternatively, the `discriminantTag` can be used directly to narrow the type.

```ts
const r1: Result<number>;

switch (r1.errorDetails.discriminantTag) {
  case ErrorResultDetailsDiscriminantTags.ApiError:
    const instanceId = r1.errorDetails.errorResponse.instance;
    break;
  case ErrorResultDetailsDiscriminantTags.AssertionFailedError:
    const errorMessage1 = r1.errorDetails.errorMessage;
    break;
  case ErrorResultDetailsDiscriminantTags.UserError:
    const errorMessage2 = r1.errorDetails.errorMessage;
    break;
  case ErrorResultDetailsDiscriminantTags.TechnicalError:
    const errorMessage3 = r1.errorDetails.errorMessage;
    break;
  case ErrorResultDetailsDiscriminantTags.ShortCircuitedError:
    const errorMessage4 = r1.errorDetails.errorMessage;
    break;
  default:
    break;
}
```

## Transforming / composing results

### `mapNoCatch(fn)`

Transforms the ok value (errors pass through unchanged).

```ts
import { Result } from "./src/results/result.types";

function parseNumber(input: string): Result<number> {
  const result = Result.ok(input); 
  return result.mapNoCatch((s) => Number.parseInt(s, 10));
}
```

### `mapCatchDefault(logProperties, fn)`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function parseNumberSafe(input: string) {
  const logProperties: StandardLogProperties = {
    context: ["parseNumberSafe"],
  };
  return Result.ok(input).mapCatchDefault(
    logProperties,
    (s) => Number.parseInt(s, 10),
  );
}
```

### `mapCatch(fn, errorResultFactory)`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function parseNumberWithCustomError(input: string) {
  const logProperties: StandardLogProperties = {
    context: ["parseNumberWithCustomError"],
  };
  return Result.ok(input).mapCatch(
    (s) => Number.parseInt(s, 10),
    (err) => Result.userError({ ...logProperties, log: false }, MyErrorCodes.Invalid, String(err)),
  );
}
```

### `mapError(fn)`

Transforms error details (ok results pass through unchanged).

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function addContext(result: Result<number>) {
  const logProperties: StandardLogProperties = {
    context: ["addContext"],
  };
  return result.mapError((err) =>
    Result.technicalError(logProperties, err.errorCode ?? "Unknown", err.errorMessage).errorDetails
  );
}
```

### `andThenNoCatch(fn)`

Sequentially composes operations that each return a `Result` (aka bind/flatMap).

```ts
import { Result } from "./src/results/result.types";

function validatePositive(n: number): Result<number> {
  if (n <= 0) {
    const logProperties: StandardLogProperties = {
      context: ["validatePositive"],
    };
    return Result.userError(logProperties, "Invalid", "Must be > 0");
  }
  return Result.ok(n);
}

function compute(input: string): Result<number> {
  return Result.ok(input)
    .mapNoCatch((s) => Number.parseInt(s, 10))
    .andThenNoCatch(validatePositive)
    .mapNoCatch((n) => n * 2);
}
```

### `andThenCatchDefault(logProperties, fn)`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function computeSafe(input: string): Result<number> {
  const logProperties: StandardLogProperties = {
    context: ["computeSafe"],
  };
  return Result.ok(input)
    .mapNoCatch((s) => Number.parseInt(s, 10))
    .andThenCatchDefault(logProperties, validatePositive)
    .mapNoCatch((n) => n * 2);
}
```

### `andThenCatch(fn, errorResultFactory)`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function computeWithCustomCatch(input: string): Result<number> {
  const logProperties: StandardLogProperties = {
    context: ["computeWithCustomCatch"],
  };
  return Result.ok(input)
    .mapNoCatch((s) => Number.parseInt(s, 10))
    .andThenCatch(
      validatePositive,
      (err) => Result.userError({ ...logProperties, log: false }, MyErrorCode.Invalid, String(err)),
    )
    .mapNoCatch((n) => n * 2);
}
```

### `orElseNoCatch(fn)`

Handles/replaces an error with a new `Result` (ok results pass through unchanged).

```ts
import { Result } from "./src/results/result.types";

function withFallback(result: Result<number>): Result<number> {
  return result.orElseNoCatch((_err) => Result.ok(0));
}
```

### `orElseCatchDefault(logProperties, fn)`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function withFallbackSafe(result: Result<number>): Result<number> {
  const logProperties: StandardLogProperties = {
    context: ["withFallbackSafe"],
  };
  return result.orElseCatchDefault(
    logProperties,
    () => Result.ok(0),
  );
}
```

### `orElseCatch(fn, errorResultFactory)`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

function withFallbackCustomCatch(result: Result<number>): Result<number> {
  const logProperties: StandardLogProperties = {
    context: ["withFallbackCustomCatch"],
  };
  return result.orElseCatch(
    () => {
      throw new Error("boom");
    },
    (err) => Result.technicalError({ ...logProperties, log: false }, "Unexpected", err),
  );
}
```

## Async usage (AsyncResult)

```ts
import type { AsyncResult } from "./src/results/result.types";
import { Result } from "./src/results/result.types";

async function loadUser(id: string): AsyncResult<{ id: string }> {
  const logProperties: StandardLogProperties = {
    context: ["loadUser"],
  };

  if (!id) {
    return Result.assertionFailedError(logProperties, MyErrorCode.Invalid, "id is required");
  }

  return Result.tryCatchDefault(logProperties, async () => {
    const user = await Promise.resolve({ id });
    return user;
  });
}
```

## Async operations on a Result

Async Result operations are invoked by passing async callbacks into the standard methods.
They return a `ResultLikePromise` that resolves to a `Result`.

### Async match / fold

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

const logProperties: StandardLogProperties = {
  context: ["example"],
};

const r = Result.ok(42);

const folded = await r.foldNoCatch(
  async (value) => value + 1,
  async () => 0,
);

const matched = await r.matchNoCatch({
  ok: async (value) => value + 1,
  error: async () => 0,
});

const matchedWithDefaultCatch = await r.matchCatchDefault(logProperties, {
  ok: async () => {
    throw new Error("boom");
  },
  error: async () => 0,
});
```

### Async transforms and chaining

Async Result operations (for example `mapNoCatch`, `andThenNoCatch`, etc. with async callbacks) return a `ResultLikePromise`.
This means you can chain async Result operations without using `.then(...)`.

`ResultLikePromise` also includes fluent helpers for most of the sync operations (like `tap`, `tapError`, `mapCatchDefault`, `andThenCatchDefault`, `orElseCatchDefault`, etc.), so you can keep chaining even after you enter async mode.

#### Sync-only chaining

```ts
import { Result } from "./src/results/result.types";

const out = Result.ok("41")
  .mapNoCatch((s) => Number.parseInt(s, 10))
  .andThenNoCatch((n) => (n > 0 ? Result.ok(n) : Result.userError({ context: ["validate"], log: false }, "Invalid", "Must be > 0")))
  .mapNoCatch((n) => n + 1);
```

#### Async-only chaining

```ts
import { Result } from "./src/results/result.types";

const out = await Result.ok(1)
  .mapNoCatch(async (n) => n + 1)
  .andThenNoCatch(async (n) => Result.ok(n + 1))
  .mapNoCatch(async (n) => n + 1);
```

#### Mixed sync and async chaining

```ts
import { Result } from "./src/results/result.types";

const r1 = Result.ok(1).mapNoCatch((n) => n + 1);
const r2 = await r1.andThenNoCatch(async (n) => Result.ok(n * 2));
const r3 = r2.mapNoCatch((n) => n + 1);
```

#### More fluent chaining on `ResultLikePromise`

```ts
import { Result } from "./src/results/result.types";
import type { StandardLogProperties } from "./src/logging/logging.types";

const logProperties: StandardLogProperties = {
  context: ["example"],
};

const out = await Result.ok("41")
  .mapNoCatch(async (s) => s)
  .tap((s) => {
    // side-effect on ok value
    void s;
  })
  .mapCatchDefault(logProperties, (s) => Number.parseInt(s, 10))
  .andThenCatchDefault(logProperties, async (n) => {
    if (n <= 0) {
      return Result.userError({ context: ["validate"], log: false }, "Invalid", "Must be > 0");
    }
    return Result.ok(n);
  })
  .orElseCatchDefault(logProperties, async (_error) => {
    // compensation / recovery path
    return Result.ok(0);
  });
```

### Async factory helpers

`ResultFactory.all` (also available as `Result.all`) combines multiple sync or async results into a single `Result` or `AsyncResult`.

```ts
import { Result } from "./src/results/result.types";

const combined = await Result.all([
  Promise.resolve(Result.ok(1)),
  Promise.resolve(Result.ok(2)),
  Promise.resolve(Result.ok(3)),
]);
```

`ResultFactory.partition` (also available as `Result.partition`) partitions a list of sync or async results into ok values and error details.

```ts
import { Result } from "./src/results/result.types";

const { values, errors } = await Result.partition([
  Promise.resolve(Result.ok(1)),
  Promise.resolve(Result.userError({ context: ["partition"], log: false }, "UE", "nope")),
  Promise.resolve(Result.ok(2)),
]);
```

## Result utility helpers

`ResultUtils` can be used to detect whether a value is a sync or async Result-like value.

```ts
import { ResultUtils } from "./src/results/result.utilities";
import { Result } from "./src/results/result.types";

const syncResult = Result.ok(1);
const asyncResult = Result.tryCatchDefault({ context: ["example"] }, async () => 1);

const isSync = ResultUtils.isSyncResult(syncResult); // true
const isAsync = ResultUtils.isAsyncResult(asyncResult); // true
```

## Other utilities

The template ships with small, focused helpers that often get used alongside Results:

- **`ObjectUtils`**: type guards for null/undefined, functions, async functions, and promise-like values.
- **`StringUtils`**: string detection helpers.
- **`LoggingUtils` + `ConsoleLogger`**: consistent log formatting and a default logger implementation.
- **`ErrorUtils`**: error formatting, support reference generation, and guard-throw helpers.

```ts
import { ObjectUtils } from "./src/objects/object.utilities";
import { StringUtils } from "./src/string.utilities";
import { LOG } from "./src/logging/logging.utilities";
import { ErrorUtils } from "./src/errors/error.utilities";

const isPromise = ObjectUtils.isPromiseLike(Promise.resolve(1));
const isString = StringUtils.isString("value");

LOG.info({ context: ["example"] }, "utilities active");

const errorId = ErrorUtils.createErrorInstanceId();
```

### ResultLikePromise

`ResultLikePromise` is returned whenever a Result operation uses an async callback, so you can continue chaining without `.then(...)`.

```ts
import { Result } from "./src/results/result.types";

const resultLikePromise = Result.ok(1)
  .mapNoCatch(async (n) => n + 1)
  .andThenNoCatch(async (n) => Result.ok(n + 1));

const resolved = await resultLikePromise;
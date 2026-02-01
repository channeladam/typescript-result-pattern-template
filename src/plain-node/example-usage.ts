// Types
import { type AllErrorResultDetails, type ApiResult, type AsyncResult, type AsyncResultLike, Result, type ResultLike } from 'ts-result-pattern';
import { StandardErrorResultDetailsDiscriminantTags } from "ts-result-pattern/src/results/error-result-details.types";
import type { StandardLogProperties } from "ts-result-pattern/src/logging/logging.types";

// Results
import type { AbstractOkResult } from 'ts-result-pattern/src/results/abstract-ok-result';
import { AbstractErrorResult } from 'ts-result-pattern/src/results/error-result';

// Error Details
import { ApiErrorResultDetails } from "ts-result-pattern/src/results/error-result-details/api-error-result-details";
import type { AssertionFailedErrorResultDetails } from 'ts-result-pattern/src/results/error-result-details/assertion-failed-error-result-details';
import type { TechnicalErrorResultDetails } from 'ts-result-pattern/src/results/error-result-details/technical-error-result-details';
import { UserErrorResultDetails } from 'ts-result-pattern/src/results/error-result-details/user-error-result-details';

// Utilities
import { LOG } from "../logging/logging.utilities";
import { ResultUtils } from 'ts-result-pattern';

/**
 * Sample payload for example results.
 */
export interface BlahType {
  stuff: string;
}

const domainContext = "MyDomain";
const appContext = "MyApp";
const classContext = "MyService";
const contextPrefix = [domainContext, appContext, classContext];

/**
 * Demonstrates usage patterns for Result and its helpers.
 */
class MyService {

  /**
   * @returns an ok result.
   */
  private _fakeSuccessfulOperation(someId: string | undefined): Result<BlahType> {
    return Result.ok<BlahType>({ stuff: 'we have stuff' });
  }

  /**
   * Demonstrates sync and async Result workflows for a service operation.
   */
  async retrieveSomeBlah(someId: string | undefined): AsyncResult<BlahType> {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.retrieveSomeBlah.name],
      someId: someId,
    };

    LOG.start(logProperties);

    // Pre-conditions / Guards
    if (!someId) {
      return Result.assertionFailedError(logProperties, 'MyErrorCode', 'someId is undefined');
    }

    // Business logic
    const someResult: Result<BlahType> = this._fakeSuccessfulOperation(someId);

    // (a) Functional-style result processing
    const xVoid: void = someResult.foldNoCatch((ok) => {
      // Do something with success
      LOG.success(logProperties, ok.stuff);
      // no return value;
    }, (error) => {
      // Do something with error
      const formattedError = error.formatErrorResult();
      LOG.error(logProperties, formattedError);
      // no return value
    });

    const xNumberOrVoid: number | void = someResult.foldNoCatch((ok) => {
      // Do something with success
      LOG.success(logProperties, ok.stuff);
      return 5;
    }, (error) => {
      // Do something with error
      const formattedError = error.formatErrorResult();
      LOG.error(logProperties, formattedError);
      // no return value
    });
    if (xNumberOrVoid) {
      const num: number = xNumberOrVoid;
    }

    const xNumberOnly: number = someResult.foldNoCatch((ok) => {
      // Do something with success
      LOG.success(logProperties, ok.stuff);
      return 5;
    }, (error) => {
      // Do something with error
      const formattedError = error.formatErrorResult();
      LOG.error(logProperties, formattedError);
      return 0;
    });

    // (b) Named-parameter matching style
    const yVoid: void = someResult.matchNoCatch({
      ok: (ok) => {
        LOG.success(logProperties, ok.stuff);
      },
      error: (error) => {
        const formattedError = error.formatErrorResult();
        LOG.error(logProperties, formattedError);
      },
    });

    const technicalErr = Result.technicalError(logProperties, 'ParseFailed', new Error('boom'));
    technicalErr.matchNoCatch({
      ok: () => {
        // [Not called]
      },
      technicalError: (error) => {
        LOG.error(logProperties, error.formatErrorResult());
      },
      error: (error) => {
        // [Not called]
      },
    });

    const okValue1: BlahType = someResult.valueOrThrow((errorDetails) => new Error(errorDetails.formatErrorResult()));
    LOG.success(logProperties, okValue1.stuff);

    const okValue2: BlahType = someResult.valueOrThrow((error) => {
      const formattedError = error.formatErrorResult();
      LOG.error(logProperties, formattedError);
      return new Error(formattedError);
    });
    LOG.success(logProperties, okValue2.stuff);

    //
    // OR:
    if (someResult.isError) {
        // Pattern: Log as close to the problem occurrence as possible
        const formattedError = someResult.errorDetails.formatErrorResult();
        LOG.error(logProperties, formattedError);
    } else {
        // Do something with success
        LOG.success(logProperties, someResult.value.stuff);
    }

    //
    // OR:
    if (someResult.isOk) {
        // Do something with success
        // someResult.value
    } else {
      // Do something with error
      // someResult.errorMessage
    }

    //
    // OR:
    if (someResult.isApiError()) {
      // Do something with API error
      LOG.error(logProperties, someResult.errorDetails.errorResponse.instance);
    } else if (someResult.isError) {
      // Pattern: Log as close to the problem occurrence as possible
      const formattedError = someResult.errorDetails.formatErrorResult();
      LOG.error(logProperties, formattedError);
    } else {
      // Do something with success
      LOG.success(logProperties, someResult.value.stuff);
    }

    //
    // OR:
    // if (someResult.isMyCustomError()) {
    //   someResult.errorMessage or whatever properties MyCustomErrorResult has
    // }

    LOG.end(logProperties);

    return someResult;
  }

  /**
   * 
   */
  async foldExamples() {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.foldExamples.name],
    };

    const okResult: AbstractOkResult<number> = Result.ok(42);
    const someResult: Result<BlahType> = this._fakeSuccessfulOperation('42');

    await someResult.foldNoCatch(
      async (ok) => {
        LOG.success(logProperties, ok.stuff);
      },
      async (error) => {
        LOG.error(logProperties, error.formatErrorResult());
      },
    );

    const foldedValue1: number | AbstractErrorResult<TechnicalErrorResultDetails, never> = okResult.foldCatchDefault(logProperties, (ok) => ok, (error) => error);
    if (foldedValue1 instanceof AbstractErrorResult) {
      const errorDetails1 = foldedValue1.errorDetails;
    }

    const foldedValue2: void | AbstractErrorResult<TechnicalErrorResultDetails, never> = okResult.foldCatchDefault(logProperties, (ok) => { if (ok === 40) throw new Error('boom'); }, (error) => error);
    if (foldedValue2 instanceof AbstractErrorResult) {
      const errorDetails2 = foldedValue2.errorDetails;
    }
  }

  /**
   * 
   */
  async matchExamples() {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.matchExamples.name],
    };

    const okResult: AbstractOkResult<number> = Result.ok(42);
    const someResult: Result<BlahType> = this._fakeSuccessfulOperation('42');

    const voidMatch: void = await someResult.matchNoCatch({
      ok: async (ok) => {
        LOG.success(logProperties, ok.stuff);
      },
      error: async (error) => {
        LOG.error(logProperties, error.formatErrorResult());
      },
    });

    const matchedValue1: number | AbstractErrorResult<TechnicalErrorResultDetails, never> = okResult.matchCatchDefault(logProperties, {
      ok: (value) => {
        if (value === 42) {
          throw new Error('boom');
        }
        return value;
      },
      assertionFailedError: () => -2,
      shortCircuitedError: () => -3,
      error: () => -1,
    });
    if (matchedValue1 instanceof AbstractErrorResult) {
      LOG.error(logProperties, matchedValue1.errorDetails.formatErrorResult());
    }

    const matchedValue2: number | AbstractErrorResult<UserErrorResultDetails, never> = okResult.matchCatch({
      ok: (value) => {
        if (value === 42) {
          throw new Error('boom');
        }
        return value;
      },
      okErrorResultFactory: (err) => Result.userError({ ...logProperties, log: false }, 'Invalid', String(err)),
      assertionFailedError: () => -2,
      shortCircuitedError: () => -3,
      error: () => -1,
    });
    if (matchedValue2 instanceof AbstractErrorResult) {
      LOG.error(logProperties, matchedValue2.errorDetails.formatErrorResult());
    }
  }

  /**
   * 
   */
  async tapExamples() {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.tapExamples.name],
    };

    const someResult: Result<BlahType> = this._fakeSuccessfulOperation('42');
    
    await someResult.tapNoCatch(async (ok) => {
      LOG.success(logProperties, ok.stuff);
    });

    await someResult.tapErrorNoCatch(async (error: AllErrorResultDetails) => {
      LOG.error(logProperties, error.formatErrorResult());
    });
  }

  /**
   * 
   */
  async mapExamples() {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.mapExamples.name],
    };

    const someResult: Result<BlahType> = this._fakeSuccessfulOperation('42');

    const mappedAsync: ResultLike<BlahType, AllErrorResultDetails> = await someResult
      .mapNoCatch(async (ok) => ({ stuff: ok.stuff.toUpperCase() }));
    const valueFromMappedAsync = mappedAsync.valueOrElse(() => false);

    const mappedErrorType: ResultLike<never, ApiErrorResultDetails | UserErrorResultDetails> = await Result.userError({ ...logProperties, log: false }, 'Invalid', 'nope')
      .mapErrorNoCatch(async (error: UserErrorResultDetails) => {
        return new ApiErrorResultDetails(
          {
            context: logProperties.context,
            correlationId: logProperties.correlationId,
            errorCode: error.errorCode,
          },
          {
            type: 'about:blank',
            title: String(error.errorMessage),
            status: 400,
            detail: String(error.errorMessage),
            instance: String(error.errorInstanceId),
          }
        );
      });
    const mappedErrorTypeValue: ApiErrorResultDetails | UserErrorResultDetails | undefined = mappedErrorType.errorDetailsOrUndefined();
    if (mappedErrorTypeValue) {
      LOG.error(logProperties, mappedErrorTypeValue.formatErrorResult());
    }
  }

  /**
   * 
   */
  async fluentChainExamples() {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.fluentChainExamples.name],
    };

    const someResult: Result<BlahType> = this._fakeSuccessfulOperation('42');

    const chainedSyncOnly: ResultLike<number, AllErrorResultDetails> = Result.ok('41')
      .mapNoCatch((s) => Number.parseInt(s, 10))
      .andThenNoCatch((n) => this.validatePositive(n))
      .mapNoCatch((n) => n + 1);

    const chainedAsyncOnly: number = await Result.ok(1)
      .mapNoCatch(async (n) => n + 1)
      .andThenNoCatch(async (n) => Result.ok(n + 1))
      .mapNoCatch(async (n) => n + 1)
      .foldNoCatch(async () => 5, async () => 6);

    const chainedMixed: ResultLike<number, AllErrorResultDetails> = await Result.ok(1)
      .mapNoCatch((n) => n + 1)
      .andThenNoCatch(async (n) => Result.ok(n * 2))
      .mapNoCatch((n) => n + 1);

    const chainedPromiseHelpers: ResultLike<BlahType, AllErrorResultDetails> = await someResult
      .mapNoCatch(async (ok) => ok)
      .tapNoCatch(async (ok) => {
        LOG.success(logProperties, ok.stuff);
      })
      .mapCatchDefault(logProperties, (ok: BlahType) => ({ stuff: ok.stuff.toUpperCase() }))
      .tapErrorNoCatch(async (error: AllErrorResultDetails) => {
        LOG.error(logProperties, error.formatErrorResult());
      })
      .andThenCatchDefault(logProperties, async (ok: BlahType) => {
        return Result.ok(ok);
      })
      .orElseCatchDefault(logProperties, async (error: AllErrorResultDetails) => {
        LOG.error(logProperties, error.formatErrorResult());
        return Result.ok({ stuff: 'recovered' });
      });

    const chainedPromiseCustomErrorFactory: ResultLike<number, TechnicalErrorResultDetails> = await Result.ok('41')
      .mapNoCatch(async (s) => s)
      .mapCatch(
        async (s) => Number.parseInt(s, 10),
        (err) => Result.userError({ ...logProperties, log: false }, 'Invalid', String(err))
      )
      .andThenCatch(
        async (n) => this.validatePositive(n),
        (err) => Result.userError({ ...logProperties, log: false }, 'Invalid', String(err))
      )
      .orElseCatch(
        async (_error) => Result.ok(0),
        (err) => Result.technicalError({ ...logProperties, log: true }, 'UNEXPECTED', err)
      );
  }

  /**
   * 
   */
  async allExamples() {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.allExamples.name],
    };

    const someResult: Result<BlahType> = this._fakeSuccessfulOperation('42');

    const allOkResults: ResultLike<number[], AllErrorResultDetails> = await Result.all([
      Promise.resolve(Result.ok(1)),
      Promise.resolve(Result.ok(2)),
      Promise.resolve(Result.ok(3)),
    ]);

    const firstErrorResult: ResultLike<number[], UserErrorResultDetails | TechnicalErrorResultDetails> = await Result.all([
      Promise.resolve(Result.ok(1)),
      Promise.resolve(Result.ok(2)),
      Promise.resolve(Result.userError({ context: [...contextPrefix, 'partition'], log: false }, 'UE', 'nope')),
      Promise.resolve(Result.ok(3)),
      Promise.resolve(Result.technicalError({ context: [...contextPrefix, 'partition'], log: false }, 'TE', 'nope')),
    ]);
    const firstErrorResultDetails: UserErrorResultDetails | TechnicalErrorResultDetails | undefined = firstErrorResult.errorDetailsOrUndefined();
    if (firstErrorResultDetails) {
      LOG.error(logProperties, firstErrorResultDetails.formatErrorResult());
    }
  }

  /**
   * 
   */
  async partitionExamples() {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.partitionExamples.name],
    };

    const someResult: Result<BlahType> = this._fakeSuccessfulOperation('42');

    const partitioned: { values: number[]; errors: (UserErrorResultDetails | TechnicalErrorResultDetails)[]; } = await Result.partition([
      Promise.resolve(Result.ok(1)),
      Promise.resolve(Result.userError({ context: [...contextPrefix, 'partition'], log: false }, 'UE', 'nope')),
      Promise.resolve(Result.ok(2)),
      Promise.resolve(Result.technicalError({ context: [...contextPrefix, 'partition'], log: false }, 'TE', 'nope')),
    ]);
  }

  /**
   * Demonstrates try/catch helpers with custom error factories.
   */
  async tryCatchExample(): Promise<void> {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.tryCatchExample.name], correlationId: "corr-1"
    };

    const r3: ResultLike<number, TechnicalErrorResultDetails> = Result.tryCatch(
      () => 42,
      (err) => Result.technicalError(logProperties, "TryCatchFailed", err),
    );

    const r4: ResultLike<{ id: string; }, TechnicalErrorResultDetails> = await Result.tryCatch(
      async () => Promise.resolve({ id: "123" }),
      (err) => Result.technicalError(logProperties, "TryCatchFailed", err),
    );

    void r3;
    void r4;
  }

  /**
   * Demonstrates wrapping functions with Result helpers.
   */
  async wrapExample(): Promise<void> {
    const logProperties: StandardLogProperties = {
      context: [...contextPrefix, this.wrapExample.name], correlationId: "corr-1"
    };

    const safeFn1: () => ResultLike<number, TechnicalErrorResultDetails> = Result.wrap(
      () => 42,
      (err) => Result.technicalError(logProperties, "WrapFailed", err)
    );
    const result1: ResultLike<number, TechnicalErrorResultDetails> = safeFn1();

    const safeFn2Async: () => AsyncResultLike<number, TechnicalErrorResultDetails> = Result.wrap(
      async () => Promise.resolve(42),     
      (err) => Result.technicalError(logProperties, "wrapFailed", err)
    );
    const result2 = await safeFn2Async();

    const safeFn3: () => ResultLike<number, AssertionFailedErrorResultDetails | TechnicalErrorResultDetails> = Result.wrapDefault(logProperties, () => 42);
    const result3: ResultLike<number, AssertionFailedErrorResultDetails | TechnicalErrorResultDetails> = safeFn3();

    const safeFn4Async: () => AsyncResultLike<number, AssertionFailedErrorResultDetails | TechnicalErrorResultDetails> = Result.wrapDefault(logProperties, () => Promise.resolve(42));
    const result4: ResultLike<number, AssertionFailedErrorResultDetails | TechnicalErrorResultDetails> = await safeFn4Async();

    void result1;
    void result2;
    void result3;
    void result4;
  }

  /**
   * Demonstrates narrowing Result error details via guards and discriminant tags.
   */
  typeNarrowingExample(): void {
    const okApiResult: ApiResult<number> = Result.ok(1);
    const okApiHasError = okApiResult.isApiError();

    const okMapped = okApiResult
      .mapNoCatch((n) => n * 2)
      .mapNoCatch((n) => n * 3);

    const apiErrorResult: Result<number> = Result.apiError(
      { context: [...contextPrefix, 'test'], correlationId: 'corr-1' },
      { type: 'about:test', title: 'Bad Request', status: 400, detail: 'Invalid', instance: '/x' }
    );

    const apiErrorResponse = apiErrorResult.isApiError() ? apiErrorResult.errorDetails.errorResponse : undefined;

    const genericErrorCorrelation = apiErrorResult.isError ? apiErrorResult.errorDetails.correlationId : undefined;

    switch (apiErrorResult.errorDetails?.discriminantTag) {
      case StandardErrorResultDetailsDiscriminantTags.ApiError:
        const instanceId = apiErrorResult.errorDetails.errorResponse.instance;
        break;
      case StandardErrorResultDetailsDiscriminantTags.AssertionFailedError:
        const errorMessage1 = apiErrorResult.errorDetails.errorMessage;
        break;
      case StandardErrorResultDetailsDiscriminantTags.UserError:
        const errorMessage2 = apiErrorResult.errorDetails.errorMessage;
        break;
      case StandardErrorResultDetailsDiscriminantTags.TechnicalError:
        const errorMessage3 = apiErrorResult.errorDetails.errorMessage;
        break;
      case StandardErrorResultDetailsDiscriminantTags.ShortCircuitedError:
        const errorMessage4 = apiErrorResult.errorDetails.errorMessage;
        break;
      default:
        break;
    }
    void okApiHasError;
    void okMapped;
    void apiErrorResponse;
    void genericErrorCorrelation;
  }

  /**
   * Demonstrates Result utilities for sync/async detection.
   */
  utilitiesExample(): void {
    const syncResult = Result.ok(1);
    const asyncResult = Result.tryCatchDefault({ context: [...contextPrefix, 'utilitiesExample'] }, async () => 2);

    const isSync = ResultUtils.isSyncResult(syncResult);
    const isAsync = ResultUtils.isAsyncResult(asyncResult);

    void isSync;
    void isAsync;
  }

  /**
   * Example async flow returning AsyncResult.
   */
  async loadUser(id: string): AsyncResult<{ id: string }> {
    if (!id) {
      return Result.assertionFailedError({ context: ["loadUser"] }, "Invalid", "id is required");
    }

    return Result.tryCatchDefault({ context: ["loadUser"] }, async () => {
      const user = await Promise.resolve({ id });
      return user;
    });
  }

  /**
   * Formats a result as a message.
   */
  toMessage(result: Result<{ name: string }>): string {
    if (result.isError) {
      return `failed: ${String(result.errorDetails.errorMessage)}`;
    }

    return `hello ${result.value.name}`;
  }

  /**
   * Validates a positive input and returns a Result.
   */
  validatePositive(n: number): Result<number> {
    if (n <= 0) {
      return Result.userError({ context: ["validatePositive"] }, "Invalid", "Must be > 0");
    }
    return Result.ok(n);
  }

  /**
   * Computes a value using a fluent Result pipeline.
   */
  compute(input: string): Result<number> {
    return Result.ok(input)
      .mapNoCatch((s) => Number.parseInt(s, 10))
      .andThenNoCatch((n) => this.validatePositive(n))
      .mapNoCatch((n) => n * 2);
  }

  /**
   * Demonstrates an error fallback path for results.
   */
  withFallback(result: Result<number>): Result<number> {
    return result.orElseNoCatch((_err) => Result.ok(0));
  }
}

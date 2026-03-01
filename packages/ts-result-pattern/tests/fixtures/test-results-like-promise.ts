import type { ResultConstructors } from 'ts-result-pattern';
import { ResultPatternConfig } from 'ts-result-pattern';

import { TestErrorResult } from './test-error-result';
import { TestOkResult } from './test-ok-result';

// /**
//  * 
//  */
// export class TestResultLikePromise<TOkValue, TErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>
//   extends AbstractResultLikePromise<TOkValue, TErrorDetails> {

//   override foldCatchDefault<TNextOkValue, TErrorReturn>(
//     logProperties: LogPropertiesDictionary,
//     onOk: (value: TOkValue) => MaybePromise<TNextOkValue>,
//     onError: (error: TErrorDetails) => MaybePromise<TErrorReturn>
//   ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
//     return this.unwrap().then((res) => res.foldCatchDefault(logProperties, onOk as any, onError as any));
//   }

//   override matchCatchDefault<TNextOkValue, TErrorReturn>(
//     logProperties: LogPropertiesDictionary,
//     handlers: MatchHandlers<TOkValue, TErrorDetails, MaybePromise<TNextOkValue>, MaybePromise<TErrorReturn>>,
//   ): MaybePromise<void | TNextOkValue | AbstractErrorResult<AbstractErrorResultDetails> | TErrorReturn> {
//     return this.unwrap().then((res) => res.matchCatchDefault(logProperties, handlers as any));
//   }

//   override tapCatchDefault(
//     logProperties: LogPropertiesDictionary,
//     onOk: (value: TOkValue) => MaybePromise<unknown>
//   ): ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
//     return TestResultLikePromise.fromPromise(this.unwrap().then((res) => res.tapCatchDefault(logProperties, onOk as any)) as any);
//   }

//   override tapErrorCatchDefault(
//     logProperties: LogPropertiesDictionary,
//     onError: (errorDetails: TErrorDetails) => MaybePromise<unknown>
//   ): ResultLike<TOkValue, TErrorDetails | AbstractErrorResultDetails> | AbstractResultLikePromise<TOkValue, TErrorDetails | AbstractErrorResultDetails> {
//     return TestResultLikePromise.fromPromise(this.unwrap().then((res) => res.tapErrorCatchDefault(logProperties, onError as any)) as any);
//   }

//   override mapCatchDefault<TNextOkValue>(
//     logProperties: LogPropertiesDictionary,
//     onOk: (value: TOkValue) => MaybePromise<TNextOkValue>
//   ): AbstractResultLikePromise<Awaited<TNextOkValue>, TErrorDetails | AbstractErrorResultDetails> {
//     return TestResultLikePromise.fromPromise(this.unwrap().then((res) => res.mapCatchDefault(logProperties, onOk as any)) as any);
//   }

//   override mapErrorCatchDefault<TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
//     logProperties: LogPropertiesDictionary,
//     onError: (errorDetails: TErrorDetails) => MaybePromise<TNextErrorDetails>
//   ): AbstractResultLikePromise<TOkValue, TErrorDetails | Awaited<TNextErrorDetails> | AbstractErrorResultDetails> {
//     return TestResultLikePromise.fromPromise(this.unwrap().then((res) => res.mapErrorCatchDefault(logProperties, onError as any)) as any);
//   }

//   override andThenCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
//     logProperties: LogPropertiesDictionary,
//     onOk: (value: TOkValue) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
//   ): AbstractResultLikePromise<TNextOkValue, TNextErrorDetails | TErrorDetails | AbstractErrorResultDetails> {
//     return TestResultLikePromise.fromPromise(this.unwrap().then((res) => res.andThenCatchDefault(logProperties, onOk as any)) as any);
//   }

//   override orElseCatchDefault<TNextOkValue, TNextErrorDetails extends AbstractErrorResultDetails = AbstractErrorResultDetails>(
//     logProperties: LogPropertiesDictionary,
//     onError: (errorDetails: TErrorDetails) => MaybePromise<Result<TNextOkValue, TNextErrorDetails>>,
//   ): AbstractResultLikePromise<TOkValue | TNextOkValue, TNextErrorDetails | AbstractErrorResultDetails> {
//     return TestResultLikePromise.fromPromise(this.unwrap().then((res) => res.orElseCatchDefault(logProperties, onError as any)) as any);
//   }
// }

/**
 * Configures test result constructors for tests that instantiate abstract result helpers directly.
 */
export function configureTestResultConstructors(): void {
  ResultPatternConfig.setResultConstructors({
    okResultCtor: TestOkResult as unknown as ResultConstructors['okResultCtor'],
    errorResultCtor: TestErrorResult as unknown as ResultConstructors['errorResultCtor'],
  });
}

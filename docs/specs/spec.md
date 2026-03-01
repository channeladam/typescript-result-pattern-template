# Specification

## Overview

This code repository focuses on two aspects to implement a Result Pattern implementation in TypeScript:

1. The core code for the Result Pattern; and
2. The test code that acts as a consumer to use the package.


## Cautions

- Be mindful of:
  - the difference in TypeScript between consumer code and packages which are different modules, and how that affects incompatible assignment of types.


## Common Requirements

- There must be compatibility between Package and Consumer types.


## Package Requirements

- The Package is a TypeScript library that provides a Result Pattern for TypeScript.
- The Package code must be independent from the Consumer code.
- The purpose is to provide all the core types, abstract implementations, factories and extensible functionality, such that the Consumer Code can be as concise as possible and not have to redefine the same overloaded function signatures.
- Have an `AbstractOkResult` class that provides common functionality for all Ok results - such that the consumer can inherit from it without having to redefine all the signatures and add their own specific functionality.
- Have an `AbstractErrorResult` class that provides common functionality for all Error results - such that the consumer can inherit from it without having to redefine all the signatures and add their own specific functionality.
- Each core function must work with and without Promises - i.e. sync or async.


## Consumer Code Requirements

- The Consumer code is a TypeScript application that uses the package.
- The Consumer code must be as concise as possible and not have to redefine the same overloaded function signatures.

- The Consumer code is implemented and proven as test code, which doubles as example code for consumers.
- This Consumer code demonstrates the practical usage of the package in real-world scenarios.
- This test code must define the type annotations on all functions and variables to prove the types are working as expected.
- Never remove the type annotations for variables in tests - they are there intentionally as part of the tests.

- Consumer code must not have to:
  - cast types
  - pass in generic type parameters when calling functions
  - use null-forgiving exclamation marks.

- The Result type/object returned from a function must be:
  - Type-safe, fluent and chainable
  - Easy to use and understand
  - Assignable to the corresponding types in the package
  - Be able to be discriminated at runtime - so that the specific Ok and Error types can be determined at runtime by properties such as `isOk` and `isError`.

- The Consumer OkResult and ErrorResult class implementations must be able to be extended and have custom discriminating functions defined by the Consumer like:
  - `isApiError`
  - `isAssertionFailedError`
  - `isTechnicalError`
  - `isUserError`
  - `isShortCircuitedError`


## Example Code

The most simple Consumer code should look like:

```typescript
interface BlahType {
stuff: string;
}

const domainContext = "MyDomain";
const appContext = "MyApp";
const classContext = "MyService";
const contextPrefix = [domainContext, appContext, classContext];

class MyService {

  /**
   * @returns an ok result.
   */
  private _fakeSuccessfulOperation(someId: string | undefined): Result<BlahType> {
    return Result.ok<BlahType>({ stuff: 'we have stuff' });
  }

  /**
   * Demonstrates or a service operation.
   */
  async retrieveSomeBlah(someId: string | undefined): Result<BlahType> {
    const logProperties: StandardLogPropertiesCore = {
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
}    
```

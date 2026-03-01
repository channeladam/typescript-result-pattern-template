import { TestResultFactory } from './test-result-factory';

let _resultFactory: TestResultFactory | undefined;

/**
 * @returns a lazily initialized shared Result factory.
 */
function getResultFactory(): TestResultFactory {
  if (!_resultFactory) {
    _resultFactory = new TestResultFactory();
  }

  return _resultFactory;
}

/**
 * The main `Result` namespace-like factory object that you will use.
 */
// export const Result = new TestResultFactory();
export const Result: TestResultFactory = new Proxy({} as TestResultFactory, {
  get(_target, propertyKey, receiver) {
    return Reflect.get(getResultFactory(), propertyKey, receiver);
  },
  set(_target, propertyKey, value, receiver) {
    return Reflect.set(getResultFactory(), propertyKey, value, receiver);
  },
}) as TestResultFactory;

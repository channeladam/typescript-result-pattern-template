import { configureResultPattern, type ErrorHandlerMap, type ResultPatternOptions } from 'ts-result-pattern';

// Lightweight NestJS type aliases to avoid taking a hard dependency while keeping compatibility.
export interface NestProvider<T = unknown> {
  provide: unknown;
  useValue?: T | undefined;
  useFactory?: ((...args: unknown[]) => T | Promise<T>) | undefined;
  inject?: unknown[] | undefined;
}

export interface NestDynamicModule {
  module: unknown;
  imports?: unknown[] | undefined;
  providers?: NestProvider[] | undefined;
  exports?: unknown[] | undefined;
  global?: boolean | undefined;
}

export interface ResultPatternModuleOptions extends ResultPatternOptions {
  global?: boolean | undefined;
}

export interface ResultPatternModuleAsyncOptions {
  imports?: unknown[] | undefined;
  inject?: unknown[] | undefined;
  useFactory: (...args: unknown[]) => ResultPatternModuleOptions | Promise<ResultPatternModuleOptions>;
  global?: boolean | undefined;
}

export const RESULT_PATTERN_OPTIONS = Symbol('RESULT_PATTERN_OPTIONS');
export const RESULT_PATTERN_HANDLER_MAP = Symbol('RESULT_PATTERN_HANDLER_MAP');

export class ResultPatternModule {
  static forRoot(options: ResultPatternModuleOptions = {}): NestDynamicModule {
    configureResultPattern(options);
    return {
      module: ResultPatternModule,
      providers: [
        { provide: RESULT_PATTERN_OPTIONS, useValue: options },
        { provide: RESULT_PATTERN_HANDLER_MAP, useValue: options.errorHandlers ?? {} satisfies ErrorHandlerMap },
      ],
      exports: [RESULT_PATTERN_OPTIONS, RESULT_PATTERN_HANDLER_MAP],
      global: options.global,
    };
  }

  static forRootAsync(options: ResultPatternModuleAsyncOptions): NestDynamicModule {
    const optionsProvider: NestProvider<ResultPatternModuleOptions> = {
      provide: RESULT_PATTERN_OPTIONS,
      useFactory: async (...args: unknown[]) => {
        const resolved = await options.useFactory(...args);
        configureResultPattern(resolved);
        return resolved;
      },
      inject: options.inject,
    };

    const handlerMapProvider: NestProvider<ErrorHandlerMap> = {
      provide: RESULT_PATTERN_HANDLER_MAP,
      useFactory: (...args: unknown[]) => {
        const [resolved] = args as [ResultPatternModuleOptions];
        return resolved?.errorHandlers ?? ({} as ErrorHandlerMap);
      },
      inject: [RESULT_PATTERN_OPTIONS],
    };

    return {
      module: ResultPatternModule,
      imports: options.imports,
      providers: [optionsProvider, handlerMapProvider],
      exports: [RESULT_PATTERN_OPTIONS, RESULT_PATTERN_HANDLER_MAP],
      global: options.global,
    };
  }
}

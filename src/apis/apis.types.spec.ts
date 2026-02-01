import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Types
import { HttpStatusCode } from './http.ietf.types';
import type { AspNetValidationProblemDetails } from './http.aspnet.types';
import type { NestJSHttpErrorResponse } from './http.nestjs.types';
import type { StandardApiErrorResponse } from './api.types';

describe('API type shapes', () => {
  test('HttpStatusCode enum has expected values', () => {
    assert.equal(HttpStatusCode.Ok200, 200);
    assert.equal(HttpStatusCode.BadInvalidRequest400, 400);
  });

  test('AspNetValidationProblemDetails accepts error map', () => {
    const details: AspNetValidationProblemDetails = {
      title: 'Invalid',
      detail: 'Bad payload',
      errors: { field: ['Required'] },
    };

    assert.equal(details.errors?.field?.[0], 'Required');
  });

  test('NestJSHttpErrorResponse matches expected shape', () => {
    const response: NestJSHttpErrorResponse = {
      statusCode: HttpStatusCode.BadInvalidRequest400,
      message: 'Bad request',
      error: 'ValidationError',
    };

    assert.equal(response.statusCode, 400);
    assert.equal(response.message, 'Bad request');
  });

  test('StandardApiErrorResponse aligns to HttpApiProblemDetails shape', () => {
    const response: StandardApiErrorResponse = {
      title: 'Bad Request',
      detail: 'Invalid',
      status: HttpStatusCode.BadInvalidRequest400,
      instance: '/x',
    };

    assert.equal(response.title, 'Bad Request');
    assert.equal(response.status, 400);
  });
});

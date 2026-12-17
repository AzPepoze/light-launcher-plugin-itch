import { describe, expect, test } from 'bun:test';
import { HttpError } from '@light-launcher/plugin-sdk/helpers';
import { ErrorCode, RpcFailure, SourceError } from '@light-launcher/plugin-sdk/types';
import { httpStatusError, requestError } from '../src/providers/itch/errors';

function httpFailure(status: number): HttpError {
  return new HttpError(status, 'https://itch.io/x', '', `HTTP ${status}`);
}

describe('itch source errors', () => {
  test('maps an HTTP status to a reason and a fixed action', () => {
    expect(httpStatusError(403, 'itch.io listing')).toMatchObject({
      code: ErrorCode.AuthRequired,
      data: { reason: 'auth_required', action: 'openAccount' },
    });
    expect(httpStatusError(404, 'itch.io listing')).toMatchObject({
      code: ErrorCode.NotFound,
      data: { reason: 'not_found' },
    });
    expect(httpStatusError(429, 'itch.io listing')).toMatchObject({
      code: ErrorCode.RateLimited,
      data: { reason: 'rate_limited', action: 'retry' },
    });
    expect(httpStatusError(503, 'itch.io listing')).toMatchObject({
      code: ErrorCode.RemoteError,
      data: { reason: 'remote_error', action: 'retry' },
    });
  });

  test('an auth failure keeps the itch.io API key hint', () => {
    expect(httpStatusError(401, 'itch.io listing')).toMatchObject({
      message: 'itch.io listing refused the request (HTTP 401).',
      data: { hint: 'Check that your itch.io API key is still valid.' },
    });
  });

  test('a thrown request keeps its status, other failures become a remote error', () => {
    expect(requestError(httpFailure(404), 'itch.io search')).toBeInstanceOf(SourceError);
    expect(requestError(httpFailure(404), 'itch.io search')).toMatchObject({
      data: { reason: 'not_found' },
    });
    expect(requestError(new Error('socket hang up'), 'itch.io search')).toMatchObject({
      message: 'itch.io search failed.',
      data: { reason: 'remote_error', action: 'retry' },
    });
    expect(requestError(new RpcFailure(ErrorCode.RateLimited, 'rate limited'), 'itch.io search')).toMatchObject({
      data: { reason: 'rate_limited', action: 'retry' },
    });
  });
});

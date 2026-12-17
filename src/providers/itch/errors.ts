import { HttpError, problemForStatus } from '@light-launcher/plugin-sdk/helpers';
import { RpcFailure, SourceError, reasonForCode, type SourceReason } from '@light-launcher/plugin-sdk/types';

const UNAUTHORIZED = 401;
const FORBIDDEN = 403;
export const NOT_FOUND = 404;

const ACCOUNT_HINT = 'Check that your itch.io API key is still valid.';

function isAuthStatus(status: number): boolean {
  return status === UNAUTHORIZED || status === FORBIDDEN;
}

export function httpStatusError(status: number, subject: string): SourceError {
  const problem = problemForStatus(status, subject);
  if (!isAuthStatus(status)) return problem;
  return new SourceError({ reason: 'auth_required', message: problem.message, hint: ACCOUNT_HINT, action: 'openAccount' });
}

/** The reason the SDK already gave a thrown request, or remote_error when it gave none */
function reasonOf(err: unknown): SourceReason {
  if (!(err instanceof RpcFailure)) return 'remote_error';
  return reasonForCode(err.code) ?? 'remote_error';
}

/** The error for a thrown request: an HTTP status maps by status, else the SDK's reason */
export function requestError(err: unknown, subject: string): SourceError {
  if (err instanceof HttpError) return httpStatusError(err.status, subject);
  return new SourceError({ reason: reasonOf(err), message: `${subject} failed.`, action: 'retry' });
}

export function invalidCursorError(): SourceError {
  return new SourceError({ reason: 'invalid_cursor', message: 'The page cursor is not valid.' });
}

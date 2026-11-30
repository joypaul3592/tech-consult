interface ApiErrorBody {
  message?: string | string[];
  /** Per-field detail; the backend's top-level message is just "Validation failed". */
  errorSources?: { path?: string; message?: string }[];
}

/**
 * Pulls the most specific message out of an RTK Query error. Both the API's
 * error envelope and a plain network failure end up here, so callers always
 * have something to show.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong.",
): string {
  const body = (error as { data?: ApiErrorBody })?.data;

  const sourceMessage = body?.errorSources?.find(
    (source) => source.message,
  )?.message;
  if (sourceMessage) return sourceMessage;

  const message = body?.message;

  // class-validator returns an array of messages when several fields fail.
  if (Array.isArray(message)) return message[0] ?? fallback;

  return message ?? fallback;
}

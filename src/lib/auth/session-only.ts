/** Present while the visitor chose not to be remembered. The admin panel's browser client reads it too. */
export const SESSION_ONLY = "session-only";

interface Life {
  maxAge?: number;
  expires?: Date;
}

/** Without an end date a browser forgets a cookie when it closes. Deleting (an age of 0) stays as it is. */
export function cookieLife<T extends Life>(options: T, sessionOnly: boolean): T {
  if (!sessionOnly || options.maxAge === 0) return options;
  const rest = { ...options };
  delete rest.maxAge;
  delete rest.expires;
  return rest;
}

/** Reads the value, because a cookie deleted earlier in the same request stays in Next's jar, empty. */
export const isSessionOnly = (jar: { get: (name: string) => { value: string } | undefined }) => jar.get(SESSION_ONLY)?.value === "1";

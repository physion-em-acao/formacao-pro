/** Preferência “Me manter conectado” (cookie próprio + maxAge dos cookies Auth). */
export const PERSIST_SESSION_COOKIE = "fp-persist-session";

/** 30 dias — alinhado a um refresh token “longo” no navegador. */
export const PERSIST_SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export type AuthCookieOptions = {
  path?: string;
  domain?: string;
  maxAge?: number;
  expires?: Date;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none" | boolean;
  [key: string]: unknown;
};

export function isPersistSessionValue(value: string | undefined): boolean {
  return value === "1";
}

export function applyPersistCookieOptions(
  options: AuthCookieOptions | undefined,
  persist: boolean,
): AuthCookieOptions {
  if (persist) {
    return {
      ...options,
      path: options?.path ?? "/",
      sameSite: options?.sameSite ?? "lax",
      maxAge: PERSIST_SESSION_MAX_AGE,
    };
  }

  const { maxAge: _maxAge, expires: _expires, ...rest } = options ?? {};
  return {
    ...rest,
    path: rest.path ?? "/",
    sameSite: rest.sameSite ?? "lax",
  };
}

export function persistPreferenceCookieOptions(persist: boolean): AuthCookieOptions {
  return applyPersistCookieOptions(
    {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
    persist,
  );
}

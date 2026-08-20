import type {
  LoginResponse,
  LoginUser,
} from "@/lib/api";

const TOKEN_KEY = "paynova_access_token";
const USER_KEY = "paynova_user";

type StorageType =
  | "local"
  | "session";

/*
 * ============================================================
 * STORAGE HELPERS
 * ============================================================
 */

function getStorage(
  type: StorageType,
): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  return type === "local"
    ? window.localStorage
    : window.sessionStorage;
}

/*
 * ============================================================
 * SAVE AUTH SESSION
 * ============================================================
 *
 * Remember me ON:
 *   localStorage
 *
 * Remember me OFF:
 *   sessionStorage
 */

export function saveAuthSession(
  data: LoginResponse,
  remember = true,
) {
  if (typeof window === "undefined") {
    return;
  }

  /*
   * Remove any previous session first.
   */
  clearAuthSession();

  const storage = getStorage(
    remember ? "local" : "session",
  );

  if (!storage) {
    return;
  }

  storage.setItem(
    TOKEN_KEY,
    data.access_token,
  );

  storage.setItem(
    USER_KEY,
    JSON.stringify(data.user),
  );
}

/*
 * ============================================================
 * GET ACCESS TOKEN
 * ============================================================
 *
 * Check persistent storage first, then
 * session storage.
 */

export function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    window.localStorage.getItem(TOKEN_KEY) ||
    window.sessionStorage.getItem(TOKEN_KEY)
  );
}

/*
 * ============================================================
 * COMPATIBILITY ALIAS
 * ============================================================
 */

export function getToken(): string | null {
  return getAccessToken();
}

/*
 * ============================================================
 * GET STORED USER
 * ============================================================
 */

export function getStoredUser(): LoginUser | null {
  if (typeof window === "undefined") {
    return null;
  }

  const rawUser =
    window.localStorage.getItem(USER_KEY) ||
    window.sessionStorage.getItem(USER_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(
      rawUser,
    ) as LoginUser;
  } catch {
    return null;
  }
}

/*
 * ============================================================
 * CLEAR AUTH SESSION
 * ============================================================
 */

export function clearAuthSession() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(
    TOKEN_KEY,
  );

  window.localStorage.removeItem(
    USER_KEY,
  );

  window.sessionStorage.removeItem(
    TOKEN_KEY,
  );

  window.sessionStorage.removeItem(
    USER_KEY,
  );
}

/*
 * ============================================================
 * AUTHENTICATED STATE
 * ============================================================
 */

export function isAuthenticated(): boolean {
  return Boolean(getAccessToken());
}
export const AUTO_SSO_ATTEMPT_KEY = 'pcss-robotics-auto-sso-attempt';
export const LOCAL_SIGN_OUT_KEY = 'pcss-robotics-local-sign-out';
const RETRY_AFTER_MS = 30 * 1000;
let signedOutInMemory = false;

export function markLocalSignOut(storage: Pick<Storage, 'setItem'>) {
  signedOutInMemory = true;
  storage.setItem(LOCAL_SIGN_OUT_KEY, '1');
}

export function clearLocalSignOut(storage: Pick<Storage, 'removeItem'>) {
  signedOutInMemory = false;
  storage.removeItem(LOCAL_SIGN_OUT_KEY);
}

export function localSignOutActive(storage: Pick<Storage, 'getItem'>) {
  return signedOutInMemory || storage.getItem(LOCAL_SIGN_OUT_KEY) === '1';
}

export function claimAutoSsoAttempt(storage: Pick<Storage, 'getItem' | 'setItem'>, force = false, now = Date.now()) {
  const previous = Number(storage.getItem(AUTO_SSO_ATTEMPT_KEY));
  if (!force && previous > 0 && now >= previous && now - previous < RETRY_AFTER_MS) return false;
  storage.setItem(AUTO_SSO_ATTEMPT_KEY, String(now));
  return true;
}

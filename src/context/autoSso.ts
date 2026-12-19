export const AUTO_SSO_ATTEMPT_KEY = 'pcss-robotics-auto-sso-attempt';
const RETRY_AFTER_MS = 30 * 1000;

export function claimAutoSsoAttempt(storage: Pick<Storage, 'getItem' | 'setItem'>, force = false, now = Date.now()) {
  const previous = Number(storage.getItem(AUTO_SSO_ATTEMPT_KEY));
  if (!force && previous > 0 && now >= previous && now - previous < RETRY_AFTER_MS) return false;
  storage.setItem(AUTO_SSO_ATTEMPT_KEY, String(now));
  return true;
}

export const EDITOR_SSO_ATTEMPT_KEY = 'pcss-robotics-editor-sso-attempt';
const RETRY_AFTER_MS = 5 * 60 * 1000;

export function claimEditorSsoAttempt(storage: Pick<Storage, 'getItem' | 'setItem'>, now = Date.now()) {
  const previous = Number(storage.getItem(EDITOR_SSO_ATTEMPT_KEY));
  if (previous > 0 && now >= previous && now - previous < RETRY_AFTER_MS) return false;
  storage.setItem(EDITOR_SSO_ATTEMPT_KEY, String(now));
  return true;
}

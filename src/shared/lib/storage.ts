/** Safe JSON storage: falls back when storage is missing, blocked or corrupted. */
const safe = <T>(run: () => T, fallback: T): T => {
  try {
    return run();
  } catch {
    return fallback;
  }
};

const create = (getStore: () => Storage) => ({
  get: <T>(key: string, fallback: T): T =>
    safe(() => {
      const raw = getStore().getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    }, fallback),
  set: (key: string, value: unknown) =>
    safe(() => getStore().setItem(key, JSON.stringify(value)), undefined),
  remove: (key: string) => safe(() => getStore().removeItem(key), undefined),
});

export const local = create(() => localStorage);
export const session = create(() => sessionStorage);

export const TOKEN_KEY = 'medwaste.session';
export const FAIL_KEY = 'medwaste.simulateErrors';

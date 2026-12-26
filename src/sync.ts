// What belongs to each person, and how two copies of it are joined. No network here.
export type Snapshot = Record<string, string>;
/** The log of lessons explored, practised, completed and assessed (src/pedagogy/progress.ts). */
export const DONE = "fretlab.learn.progress";
export const MATERIALS = "fretlab.v2.materials";
export const RESUME = "fretlab.pref.guided.resume";
const EXERCISES = "fretlab.v3.exercises";
/** Account bookkeeping the theme and the size stay on the device whoever signs in. */
const ACCOUNT = "fretlab.account.";
const shared = (key: string) => key === "fretlab.theme" || key === "fretlab.zoom" || key.startsWith(ACCOUNT);
export const isPersonal = (key: string) => key.startsWith("fretlab.") && !shared(key);
/** Where this screen was. It changes with the account, but it does not travel to other devices. */
const local = [
  "space",
  "guided.view",
  "active.material",
  "lab.material",
  "reference.root",
  "reference.scale",
].map((k) => "fretlab.pref." + k);
export const isSynced = (key: string) =>
  [DONE, MATERIALS, EXERCISES].includes(key) || (key.startsWith("fretlab.pref.") && !local.includes(key));

export function collect(storage: Storage, wanted: (key: string) => boolean): Snapshot {
  const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i)!)
    .filter(wanted)
    .sort();
  return Object.fromEntries(keys.map((k) => [k, storage.getItem(k)!]));
}
export function replace(storage: Storage, wanted: (key: string) => boolean, next: Snapshot) {
  for (const key of Object.keys(collect(storage, wanted))) if (!(key in next)) storage.removeItem(key);
  for (const [key, value] of Object.entries(next))
    if (storage.getItem(key) !== value) storage.setItem(key, value);
}
export const sameSnapshot = (a: Snapshot, b: Snapshot) =>
  Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);

function list<T>(text: string | undefined): T[] {
  try {
    const value = JSON.parse(text ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
/**
 * Joins what changed here with what changed on another device since both were equal (`base`).
 * Practised steps are only added. Saved pieces are joined one by one. In anything else, what was
 * changed here wins.
 */
export function merge(base: Snapshot, here: Snapshot, there: Snapshot): Snapshot {
  const result: Snapshot = {};
  for (const key of new Set([...Object.keys(there), ...Object.keys(here)])) {
    const value =
      key === DONE || key === EXERCISES
        ? JSON.stringify([...new Set([...list<string>(there[key]), ...list<string>(here[key])])])
        : key === MATERIALS
          ? mergeMaterials(base[key], here[key], there[key])
          : here[key] !== base[key]
            ? here[key]
            : there[key];
    if (value !== undefined) result[key] = value;
  }
  return result;
}
function mergeMaterials(base?: string, here?: string, there?: string) {
  type Item = { id: string };
  const before = new Map(list<Item>(base).map((m) => [m.id, JSON.stringify(m)]));
  const mine = list<Item>(here),
    theirs = list<Item>(there);
  const mineIds = new Set(mine.map((m) => m.id)),
    theirIds = new Set(theirs.map((m) => m.id));
  const edited = (m: Item) => before.get(m.id) !== JSON.stringify(m);
  return JSON.stringify([
    // New or edited here, or untouched and still saved there.
    ...mine
      .filter((m) => edited(m) || theirIds.has(m.id))
      .map((m) => (edited(m) ? m : theirs.find((t) => t.id === m.id)!)),
    // Saved there. Missing here only counts as deleted if it was here before and nobody edited it.
    ...theirs.filter((m) => !mineIds.has(m.id) && edited(m)),
  ]);
}
/** A guest's practice enters an account: it adds steps and pieces and keeps the account's settings. */
export function adopt(guest: Snapshot, account: Snapshot): Snapshot {
  const settings = Object.fromEntries(
    Object.entries(guest).filter(([k]) => ![DONE, MATERIALS, EXERCISES].includes(k)),
  );
  return { ...settings, ...merge({}, pick(guest, [DONE, MATERIALS, EXERCISES]), account) };
}
const pick = (s: Snapshot, keys: string[]) =>
  Object.fromEntries(Object.entries(s).filter(([k]) => keys.includes(k)));
export const practice = (s: Snapshot) => ({
  steps: list(s[DONE]).length,
  pieces: list(s[MATERIALS]).length,
});

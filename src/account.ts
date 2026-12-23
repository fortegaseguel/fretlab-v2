import { useSyncExternalStore } from "react";
import { newId } from "./ids";
import {
  adopt,
  collect,
  isPersonal,
  isSynced,
  merge,
  practice,
  replace,
  sameSnapshot,
  type Snapshot,
} from "./sync";

export type User = { id: string; name: string; email: string; admin?: boolean };
export type SyncState = "saved" | "saving" | "offline" | "expired";
export type Account = {
  /** Whether this server offers signing in. */
  login: boolean;
  /** Google is paused until the app has a public address. */
  google: boolean;
  /** Creating an account asks for a code sent by mail. */
  mail: boolean;
  /** Creating an account asks for an invitation code. */
  invite: boolean;
  user: User | null;
  sync: SyncState;
  /** Practice without an account found on this device when signing in. */
  guest: { steps: number; pieces: number } | null;
};
const USER = "fretlab.account.user",
  BASE = "fretlab.account.base",
  REV = "fretlab.account.rev";
const stashKey = (owner: string) => "fretlab.account.stash." + owner;
const store = localStorage;
const read = <T>(key: string, fallback: T): T => {
  try {
    return JSON.parse(store.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => store.setItem(key, JSON.stringify(value));

// ---- State for the interface ----
let state: Account = {
  login: false,
  google: false,
  mail: false,
  invite: false,
  user: null,
  sync: "saved",
  guest: null,
};
const listeners = new Set<() => void>();
function set(change: Partial<Account>) {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
}
export const useAccount = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );

// ---- Server ----
class Answer extends Error {
  constructor(
    public status: number,
    public body: any,
  ) {
    super("HTTP " + status);
  }
}
async function call(method: string, path: string, body?: unknown, keepalive = false) {
  const r = await fetch("/api" + path, {
    method,
    keepalive,
    headers: method === "GET" ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(method === "GET" ? 4000 : 15000),
  });
  const content = await r.json();
  if (!r.ok) throw new Answer(r.status, content);
  return content;
}
type Remote = { rev: number; data: Snapshot };

// ---- Whose practice is on this device ----
type Stash = { personal: Snapshot; base: Snapshot; rev: number };
/** Puts away everything of one person and leaves the place ready for another. */
function swap(from: string, to: string, next: User | null) {
  const stash: Stash = { personal: collect(store, isPersonal), base: read(BASE, {}), rev: read(REV, 0) };
  const coming = read<Stash>(stashKey(to), { personal: {}, base: {}, rev: 0 });
  replace(store, isPersonal, {});
  store.removeItem(BASE);
  store.removeItem(stashKey(to));
  try {
    if (Object.keys(stash.personal).length) write(stashKey(from), stash);
  } catch (e) {
    // No room to keep both: nothing changes hands.
    replace(store, isPersonal, stash.personal);
    write(BASE, stash.base);
    if (Object.keys(coming.personal).length) write(stashKey(to), coming);
    throw e;
  }
  replace(store, isPersonal, coming.personal);
  write(BASE, coming.base);
  write(REV, coming.rev);
  if (next) write(USER, next);
  else store.removeItem(USER);
}
function settle(remote: Remote) {
  const joined = merge(read(BASE, {}), collect(store, isSynced), remote.data);
  replace(store, isSynced, joined);
  write(BASE, remote.data);
  write(REV, remote.rev);
}

/** Runs before the first screen, so that nothing is read from the wrong person. */
export async function startAccount() {
  const known = read<User | null>(USER, null);
  let session: { login: boolean; google: boolean; mail?: boolean; invite?: boolean; user: User | null };
  try {
    session = await call("GET", "/session");
  } catch {
    // Without the server the app still works with what is on the device.
    if (known) watch(known);
    return set({ user: known, sync: "offline" });
  }
  const { login, google, mail = false, invite = false, user } = session;
  set({ login, google, mail, invite });
  countVisit();
  try {
    if (known?.id !== user?.id) swap(known?.id ?? "guest", user?.id ?? "guest", user);
  } catch {
    return set({ user: known, sync: known ? "expired" : "saved" });
  }
  if (!user) return;
  write(USER, user);
  let sync: SyncState = "saved";
  try {
    settle(await call("GET", "/progress"));
  } catch {
    sync = "offline";
  }
  const left = practice(read<Stash>(stashKey("guest"), { personal: {}, base: {}, rev: 0 }).personal);
  const asked = read<string[]>("fretlab.account.declined", []).includes(user.id);
  set({ user, sync, guest: !asked && left.steps + left.pieces ? left : null });
  watch(user);
}

/** Answer to «¿sumo lo que practicaste sin cuenta?». */
export function answerGuest(join: boolean) {
  const { user } = state;
  if (!user) return;
  if (join) {
    const guest = read<Stash>(stashKey("guest"), { personal: {}, base: {}, rev: 0 });
    const mine = Object.fromEntries(Object.entries(guest.personal).filter(([k]) => isSynced(k)));
    replace(store, isSynced, adopt(mine, collect(store, isSynced)));
    store.removeItem(stashKey("guest"));
    void push(user);
  } else write("fretlab.account.declined", [...read<string[]>("fretlab.account.declined", []), user.id]);
  set({ guest: null });
}

// ---- Saving ----
let pushing: Promise<boolean> | null = null;
const push = (user: User, keepalive = false) =>
  (pushing ??= send(user, keepalive).finally(() => (pushing = null)));
/** Sends what changed here. True when the server has everything. */
async function send(user: User, keepalive: boolean): Promise<boolean> {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (read<User | null>(USER, null)?.id !== user.id) return false;
    const data = collect(store, isSynced);
    if (sameSnapshot(data, read(BASE, {}))) {
      if (state.sync === "saving") set({ sync: "saved" });
      return true;
    }
    if (state.sync === "saved") set({ sync: "saving" });
    const body = { user: user.id, rev: read(REV, 0), data };
    try {
      // The browser limits what it sends while the page closes.
      const small = keepalive && JSON.stringify(body).length < 60000;
      const { rev } = await call("PUT", "/progress", body, small);
      write(BASE, data);
      write(REV, rev);
      set({ sync: "saved" });
    } catch (e) {
      if (e instanceof Answer && e.status === 409) settle(e.body as Remote);
      else {
        set({ sync: e instanceof Answer && [401, 403].includes(e.status) ? "expired" : "offline" });
        return false;
      }
    }
  }
  return false;
}
let watching = false;
function watch(user: User) {
  if (watching) return;
  watching = true;
  setInterval(() => state.sync !== "expired" && void push(user).catch(() => {}), 4000);
  document.addEventListener(
    "visibilitychange",
    () => document.visibilityState === "hidden" && void push(user, true).catch(() => {}),
  );
}
// Another tab signed in or out: this one would be showing somebody else's practice.
window.addEventListener("storage", (e) => {
  if (e.key !== USER) return;
  const id = (text: string | null) => (text ? (JSON.parse(text) as User).id : null);
  if (id(e.newValue) !== id(e.oldValue)) window.location.reload();
});

function leave() {
  const { user } = state;
  swap(user!.id, "guest", null);
  // It is already on the server, or the person asked to delete it.
  store.removeItem(stashKey(user!.id));
  restart();
}
/** Opens the app again from the home page: the place in the history belonged to somebody else. */
function restart() {
  window.history.replaceState(null, "", "/");
  window.location.reload();
}
export type Credentials = {
  username: string;
  password: string;
  email?: string;
  code?: string;
  invite?: string;
};
const reason = (e: unknown) =>
  e instanceof Answer && e.body?.error
    ? String(e.body.error)
    : "No llego al servidor. Prueba otra vez en un momento.";
/** Sends a code to the address of whoever is signing up. Returns what went wrong. */
export async function askCode(username: string, email: string) {
  try {
    await call("POST", "/register/code", { username, email });
    return "";
  } catch (e) {
    return reason(e);
  }
}
/** Signs in, or creates the account first. Returns what went wrong, in words for the person. */
export async function enter(kind: "login" | "register", person: Credentials) {
  try {
    await call("POST", "/" + kind, person);
  } catch (e) {
    return reason(e);
  }
  // The start of the app sorts out whose practice is on this device.
  restart();
  return "";
}
// ---- Visits ----
/**
 * One visit per sitting: a browser opening FretLab counts once until it is closed. The device
 * is known by a random id that stays on it; the server keeps only its hash.
 */
function countVisit() {
  try {
    if (sessionStorage.getItem("fretlab.visit")) return;
    sessionStorage.setItem("fretlab.visit", "1");
    let visitor = store.getItem("fretlab.visitor");
    if (!visitor) {
      visitor = newId();
      store.setItem("fretlab.visitor", visitor);
    }
    void call("POST", "/visit", { visitor }).catch(() => {});
  } catch {}
}
export type VisitSpan = { visits: number; visitors: number; members: number };
export type VisitReport = {
  today: VisitSpan;
  week: VisitSpan;
  month: VisitSpan;
  total: VisitSpan;
  days: (VisitSpan & { day: string })[];
};
export const visits = async (): Promise<VisitReport> => await call("GET", "/admin/visits");

// ---- Whoever manages FretLab ----
/** Times in seconds. `practised` is the last time something was saved. */
export type Person = { id: string; name: string; email: string; created: number; practised: number | null };
export const people = async (): Promise<Person[]> => (await call("GET", "/admin/users")).users;
/** Returns what went wrong. */
export async function deletePerson(id: string) {
  try {
    await call("DELETE", "/admin/users", { id });
    return "";
  } catch (e) {
    return reason(e);
  }
}
/** Closes the session once everything is saved. False if something could not be sent. */
export async function signOut() {
  if (!state.user || !(await push(state.user))) return false;
  try {
    await call("POST", "/logout", {});
  } catch {
    return false;
  }
  leave();
  return true;
}
export async function deleteAccount() {
  if (!state.user) return false;
  try {
    await call("DELETE", "/account", {});
  } catch {
    return false;
  }
  leave();
  return true;
}

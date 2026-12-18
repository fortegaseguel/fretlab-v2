import { useEffect, useRef } from "react";

// Browser back and forward. Each space writes its own part of the entry, under its key.
type Entry = Record<string, unknown>;
const read = (): Entry => (window.history.state?.fretlab as Entry | undefined) ?? {};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

let pending: { values: Entry; push: boolean } | null = null;
let travelling = false;
if (typeof window !== "undefined")
  window.addEventListener(
    "popstate",
    () => {
      travelling = true;
      setTimeout(() => (travelling = false), 100);
    },
    { capture: true },
  );

/** Several spaces can change in one click. They share a single entry. */
function write(key: string, value: unknown, push: boolean) {
  if (!pending) {
    pending = { values: {}, push: false };
    queueMicrotask(() => {
      const { values, push } = pending!;
      pending = null;
      const state = { ...window.history.state, fretlab: { ...read(), ...values } };
      if (push) window.history.pushState(state, "");
      else window.history.replaceState(state, "");
    });
  }
  pending.values[key] = value;
  pending.push ||= push;
}

/**
 * Records `place` in the browser history: a new place is a new entry. `detail` travels with the
 * entry but does not create one. `restore` receives both when the student goes back or forward.
 */
export function useHistoryPlace<P, D = null>(
  key: string,
  place: P,
  restore: (place: P, detail: D) => void,
  detail: D = null as D,
) {
  const latest = useRef(restore);
  latest.current = restore;
  const mounted = useRef(false);
  const json = JSON.stringify([place, detail]);
  useEffect(() => {
    const [nextPlace, nextDetail] = JSON.parse(json) as [P, D];
    const stored = read()[key] as { place: P; detail: D } | undefined;
    const first = !mounted.current;
    mounted.current = true;
    // Coming back from another space: the entry knows where the student was.
    if (first && travelling && stored) {
      if (!same(stored, { place: nextPlace, detail: nextDetail }))
        latest.current(stored.place, stored.detail);
      return;
    }
    if (stored && same(stored.place, nextPlace)) {
      if (!same(stored.detail, nextDetail)) write(key, { place: nextPlace, detail: nextDetail }, false);
      return;
    }
    write(key, { place: nextPlace, detail: nextDetail }, !!stored && !travelling);
  }, [key, json]);
  useEffect(() => {
    const back = () => {
      const stored = read()[key] as { place: P; detail: D } | undefined;
      if (stored) latest.current(stored.place, stored.detail);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [key]);
}

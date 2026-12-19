import { describe, expect, it } from "vitest";
import { adopt, collect, DONE, isPersonal, isSynced, MATERIALS, merge, replace, type Snapshot } from "./sync";

const j = JSON.stringify;
const piece = (id: string, title = id) => ({ id, title });
const memory = (data: Snapshot) => {
  const m = new Map(Object.entries(data));
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  } as Storage;
};
const materials = (s: Snapshot) =>
  (JSON.parse(s[MATERIALS]) as { id: string; title: string }[]).map((m) => m.title);

describe("progress of each person", () => {
  it("keeps the theme and the account on the device", () => {
    expect(["fretlab.theme", "fretlab.account.user", "otra"].some(isPersonal)).toBe(false);
    expect([DONE, MATERIALS, "fretlab.pref.space", "fretlab.columns"].every(isPersonal)).toBe(true);
    expect([DONE, MATERIALS, "fretlab.pref.guided.resume"].every(isSynced)).toBe(true);
    expect(["fretlab.pref.space", "fretlab.pref.active.material", "fretlab.columns"].some(isSynced)).toBe(
      false,
    );
  });
  it("replaces one person's things and leaves the rest", () => {
    const s = memory({ [DONE]: "[1]", "fretlab.pref.a": "1", "fretlab.theme": "dark", ajena: "x" });
    replace(s, isPersonal, { "fretlab.pref.b": "2" });
    expect(collect(s, () => true)).toEqual({ "fretlab.pref.b": "2", "fretlab.theme": "dark", ajena: "x" });
  });
  it("never loses a practised step", () => {
    const r = merge({ [DONE]: j(["a", "b"]) }, { [DONE]: j(["a", "c"]) }, { [DONE]: j(["a", "b", "d"]) });
    expect(JSON.parse(r[DONE]).sort()).toEqual(["a", "b", "c", "d"]);
  });
  it("joins the library piece by piece", () => {
    const base = { [MATERIALS]: j([piece("1"), piece("2"), piece("3"), piece("4")]) };
    // Here: 1 deleted, 2 edited, 5 new. There: 2 and 3 deleted, 4 edited, 6 new.
    const here = { [MATERIALS]: j([piece("5"), piece("2", "2 mía"), piece("3"), piece("4")]) };
    const there = { [MATERIALS]: j([piece("6"), piece("1"), piece("4", "4 suya")]) };
    expect(materials(merge(base, here, there))).toEqual(["5", "2 mía", "4 suya", "6"]);
    // Deleted here, but edited there since then: it stays.
    const edited = { [MATERIALS]: j([piece("1", "1 suya")]) };
    expect(materials(merge(base, { [MATERIALS]: "[]" }, edited))).toEqual(["1 suya"]);
  });
  it("prefers the settings changed here and takes the others from there", () => {
    const base = { "fretlab.pref.a": "1", "fretlab.pref.b": "1" };
    const here = { "fretlab.pref.a": "2", "fretlab.pref.b": "1" };
    const there = { "fretlab.pref.a": "3", "fretlab.pref.b": "4", "fretlab.pref.c": "5" };
    expect(merge(base, here, there)).toEqual({
      "fretlab.pref.a": "2",
      "fretlab.pref.b": "4",
      "fretlab.pref.c": "5",
    });
    expect(merge(base, base, base)).toEqual(base);
    expect(merge({}, {}, there)).toEqual(there);
  });
  it("adds a guest's practice without touching the account's settings", () => {
    const guest = {
      [DONE]: j(["a"]),
      [MATERIALS]: j([piece("g")]),
      "fretlab.pref.a": "1",
      "fretlab.pref.b": "1",
    };
    const account = { [DONE]: j(["b"]), [MATERIALS]: j([piece("c")]), "fretlab.pref.a": "9" };
    const r = adopt(guest, account);
    expect(JSON.parse(r[DONE]).sort()).toEqual(["a", "b"]);
    expect(materials(r)).toEqual(["g", "c"]);
    expect([r["fretlab.pref.a"], r["fretlab.pref.b"]]).toEqual(["9", "1"]);
  });
  it("survives unreadable data", () => {
    expect(merge({}, { [DONE]: "{roto" }, { [DONE]: j(["a"]) })[DONE]).toBe(j(["a"]));
  });
});

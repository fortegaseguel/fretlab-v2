import { useSyncExternalStore } from "react";
// Size of everything on screen. It belongs to the device, like the theme.
export const zoomLevels = [90, 100, 110, 120, 130, 140, 150];
const KEY = "fretlab.zoom";
const read = () => {
  const n = Number(localStorage.getItem(KEY));
  return zoomLevels.includes(n) ? n : 100;
};
let level = typeof localStorage === "undefined" ? 100 : read();
const listeners = new Set<() => void>();

/** Below this width, in layout pixels, the header has no room for the A− and A+ buttons. */
const NARROW = 480;
/** How many screen pixels one layout pixel takes. A narrow window does not grow past what fits. */
export const scale = () => Math.min(level / 100, Math.max(1, innerWidth / (NARROW + 1)));
/** Window size and element position in layout pixels, the ones that styles use. */
export const view = () => ({ width: innerWidth / scale(), height: innerHeight / scale() });
export function rectOf(node: Element) {
  const r = node.getBoundingClientRect(),
    s = scale();
  return { left: r.left / s, top: r.top / s, width: r.width / s, height: r.height / s };
}
export const isNarrow = (width: number) => view().width <= width;

/** «(max-width: 760px)» has to count the space that is left once everything is bigger. */
export const scaleQuery = (text: string, s: number) =>
  text.replace(
    /((?:max|min)-width:\s*)([\d.]+)px/g,
    (_, name, n) => name + Math.round(n * s * 100) / 100 + "px",
  );
const written = new WeakMap<MediaList, string>();
function scaleRules(rules: CSSRuleList) {
  for (const rule of rules) {
    if (rule instanceof CSSMediaRule) {
      if (!written.has(rule.media)) written.set(rule.media, rule.media.mediaText);
      const next = scaleQuery(written.get(rule.media)!, scale());
      if (rule.media.mediaText !== next) rule.media.mediaText = next;
    }
    if ("cssRules" in rule) scaleRules(rule.cssRules as CSSRuleList);
  }
}
let applied = 0;
/** Draws the chosen size, now and when the window changes. */
export function startZoom() {
  applyZoom();
  window.addEventListener("resize", () => scale() !== applied && applyZoom());
}
function applyZoom() {
  applied = scale();
  const root = document.documentElement;
  root.style.setProperty("--zoom", String(scale()));
  root.style.zoom = String(scale());
  for (const sheet of document.styleSheets)
    try {
      scaleRules(sheet.cssRules);
    } catch {
      // A browser extension's sheet cannot be read.
    }
  window.dispatchEvent(new Event("resize"));
}
export function setZoom(next: number) {
  level = next;
  localStorage.setItem(KEY, String(next));
  applyZoom();
  listeners.forEach((l) => l());
}
export const useZoom = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => level,
  );

// The consultation panel opens over any space without changing the lesson.
export type ReferenceRequest =
  | { tab: "scales"; scale?: string; root?: number }
  | { tab: "chords"; scale?: string; root?: number }
  | { tab: "borrow"; root?: number }
  | { tab: "concepts"; concept?: string; root?: number }
  | { tab: "maps"; view?: "inside" | "scales" | "ways" | "circle" | "modes"; root?: number };
const NAME = "fretlab:reference";
export const openReference = (request: ReferenceRequest) =>
  window.dispatchEvent(new CustomEvent(NAME, { detail: request }));
export function onReference(listen: (request: ReferenceRequest) => void) {
  const handler = (e: Event) => listen((e as CustomEvent<ReferenceRequest>).detail);
  window.addEventListener(NAME, handler);
  return () => window.removeEventListener(NAME, handler);
}

// A lesson can open the Playground on one of its tools. The request is read once, when it opens.
const TOOL = "fretlab:next-tool";
export const requestTool = (tool: string) => sessionStorage.setItem(TOOL, tool);
export function takeRequestedTool() {
  const tool = sessionStorage.getItem(TOOL);
  sessionStorage.removeItem(TOOL);
  return tool ?? undefined;
}

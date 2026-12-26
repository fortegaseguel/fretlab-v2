import type { Material } from "./session";

/** A Guitar Pro file in the library: one piece with the tracks you can see and practise. */
export type LibraryPiece = { id: string; title: string; tracks: { name: string; material: Material }[] };

/**
 * The piece a track belongs to. Tracks imported before pieces existed are joined by their title,
 * «Song · Track», which is how they were named.
 */
export function pieceOf(m: Material) {
  // A saved version keeps its piece and says what changed after the track's name.
  if (m.piece)
    return m.parentId && m.title.startsWith(m.piece.title + " · ")
      ? { ...m.piece, track: m.title.slice(m.piece.title.length + 3) }
      : m.piece;
  const cut = m.source === "import" ? m.title.lastIndexOf(" · ") : -1;
  if (cut < 0) return { id: m.id, title: m.title, track: "" };
  return {
    id: "title:" + m.title.slice(0, cut),
    title: m.title.slice(0, cut),
    track: m.title.slice(cut + 3),
  };
}

/** Pieces in the order of the library, each with its tracks in the order of the file. */
export function groupPieces(list: Material[]): LibraryPiece[] {
  const byId = new Map<string, LibraryPiece>();
  for (const m of list) {
    const p = pieceOf(m);
    const piece = byId.get(p.id) ?? { id: p.id, title: p.title, tracks: [] };
    piece.tracks.push({ name: p.track || m.title, material: m });
    byId.set(p.id, piece);
  }
  // The library keeps the newest first, and the tracks of a file were saved first to last.
  for (const piece of byId.values()) if (piece.tracks.length > 1) piece.tracks.reverse();
  return [...byId.values()];
}

const isBass = (m: Material) => m.tuning.length <= 5 && Math.min(...m.tuning) < 38;
/** The track that opens first: a guitar, before the bass. */
export const mainTrack = (piece: LibraryPiece) =>
  (piece.tracks.find((t) => !isBass(t.material)) ?? piece.tracks[0]).material;

/** The other tracks of the piece a material belongs to. */
export function siblings(m: Material, list: Material[]) {
  const id = pieceOf(m).id;
  return groupPieces(list).find((p) => p.id === id && p.tracks.length > 1) ?? null;
}

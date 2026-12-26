/** FretLab's own voices, read on the server (Piper). Without that service there are none. */
export interface ServerVoice {
  id: string;
  label: string;
}

let listing: Promise<ServerVoice[]> | undefined;
export function serverVoices(): Promise<ServerVoice[]> {
  listing ??= fetch("/api/voice/voices")
    .then((r) => (r.ok ? r.json() : []))
    .then((v) => (Array.isArray(v) ? v : []))
    .catch(() => []);
  return listing;
}

/** Splits a text into sentences, joined again up to `max` characters, so the first one sounds soon. */
export function chunks(text: string, max = 260): string[] {
  const sentences = text.match(/[^.!?…:;]+[.!?…:;]*\s*/g) ?? [];
  const out: string[] = [];
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    // A sentence too long for one request is cut at commas, and at spaces as a last resort.
    const parts = s.length <= max ? [s] : (s.match(new RegExp(`.{1,${max - 1}}(?:,|\\s|$)`, "g")) ?? [s]);
    for (const p of parts.map((x) => x.trim()).filter(Boolean)) {
      const last = out.length - 1;
      // The first chunk stays short so the voice starts at once; the rest gather up.
      if (last > 0 && out[last].length + p.length + 1 <= max) out[last] += " " + p;
      else out.push(p);
    }
  }
  return out;
}

/** Reads a text with a server voice, one chunk at a time, fetching the next while the current one plays. */
export class ServerReader {
  private audio = new Audio();
  private abort = new AbortController();
  private urls: string[] = [];
  private stopped = false;

  constructor(
    private voice: string,
    private rate: number,
    private onEnd: () => void,
    private onError: () => void,
  ) {}

  private fetchChunk(text: string): Promise<string> {
    return fetch("/api/voice/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voice: this.voice, text, rate: this.rate }),
      signal: this.abort.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error("voz " + r.status);
        return r.blob();
      })
      .then((b) => {
        const url = URL.createObjectURL(b);
        this.urls.push(url);
        return url;
      });
  }

  async start(text: string) {
    const list = chunks(text);
    try {
      let next = list.length ? this.fetchChunk(list[0]) : undefined;
      for (let i = 0; i < list.length && next; i++) {
        const url = await next;
        next = i + 1 < list.length ? this.fetchChunk(list[i + 1]) : undefined;
        next?.catch(() => {});
        if (this.stopped) return;
        this.audio.src = url;
        await new Promise<void>((resolve, reject) => {
          this.audio.onended = () => resolve();
          this.audio.onerror = () => reject(new Error("audio"));
          this.audio.play().catch(reject);
        });
        if (this.stopped) return;
      }
      this.cleanup();
      this.onEnd();
    } catch {
      if (this.stopped) return;
      this.cleanup();
      this.onError();
    }
  }

  pause() {
    this.audio.pause();
  }
  resume() {
    void this.audio.play().catch(() => {});
  }
  stop() {
    this.stopped = true;
    this.abort.abort();
    this.audio.pause();
    this.audio.onended = null;
    this.cleanup();
  }
  private cleanup() {
    for (const u of this.urls) URL.revokeObjectURL(u);
    this.urls = [];
  }
}

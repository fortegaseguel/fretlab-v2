import { useEffect, useRef, useState } from "react";
import { usePreference } from "../preferences";
import { spanishVoices } from "../narration";
import { ServerReader, serverVoices, type ServerVoice } from "../voice-client";

/** A FretLab voice is stored with this prefix; any other name is a voice of the browser. */
const OWN = "fretlab:";

const supported = typeof window !== "undefined" && "speechSynthesis" in window;

/**
 * An optional voice that reads the lesson. Off by default; when it is on, it reads each lesson and each
 * sub-unit as it opens, and it can be paused, repeated or switched off. `parts` is the text to read, in
 * order, already prepared with speakable().
 */
export function Narrator({ parts, signature }: { parts: string[]; signature: string }) {
  const [on, setOn] = usePreference("narrator.on", false);
  const [voiceName, setVoiceName] = usePreference("narrator.voice", "");
  const [rate, setRate] = usePreference("narrator.rate", 1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [own, setOwn] = useState<ServerVoice[]>([]);
  const [notice, setNotice] = useState("");
  const reader = useRef<ServerReader | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const text = parts.filter(Boolean).join(" ");
  const latest = useRef(text);
  latest.current = text;
  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(spanishVoices(speechSynthesis.getVoices()));
    load();
    speechSynthesis.addEventListener("voiceschanged", load);
    void serverVoices().then(setOwn);
    return () => speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);
  // The chosen voice, or the first one there is: the browser's first, then FretLab's.
  const chosen =
    (voiceName.startsWith(OWN)
      ? own.some((v) => OWN + v.id === voiceName) && voiceName
      : voices.some((v) => v.name === voiceName) && voiceName) ||
    voices[0]?.name ||
    (own[0] ? OWN + own[0].id : "");
  function stop() {
    if (!supported) return;
    reader.current?.stop();
    reader.current = null;
    speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }
  function read(browserOnly = false) {
    if (!supported || !latest.current) return;
    reader.current?.stop();
    reader.current = null;
    speechSynthesis.cancel();
    setNotice("");
    if (!browserOnly && chosen.startsWith(OWN)) {
      const r = new ServerReader(
        chosen.slice(OWN.length),
        rate,
        () => (setSpeaking(false), setPaused(false)),
        () => {
          // Without the server the browser's voice reads, so the lesson is not left silent.
          if (voices.length) {
            setNotice("La voz de FretLab no respondió: lee la del navegador.");
            read(true);
          } else {
            setNotice("La voz de FretLab no respondió.");
            setSpeaking(false);
            setPaused(false);
          }
        },
      );
      reader.current = r;
      void r.start(latest.current);
      setSpeaking(true);
      setPaused(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(latest.current);
    const voice = voices.find((v) => v.name === chosen) ?? voices[0];
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? "es-ES";
    u.rate = rate;
    u.onend = () => (setSpeaking(false), setPaused(false));
    u.onerror = () => (setSpeaking(false), setPaused(false));
    speechSynthesis.speak(u);
    setSpeaking(true);
    setPaused(false);
  }
  // Each new lesson or sub-unit is read from the start when the narrator is on.
  useEffect(() => {
    if (on) read();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, signature, chosen]);
  // Leaving the lesson silences the voice.
  useEffect(() => () => void (supported && (reader.current?.stop(), speechSynthesis.cancel())), []);
  if (!supported) return null;
  return (
    <div className={"narrator" + (on ? " on" : "")} role="group" aria-label="Narrador">
      <button
        aria-pressed={on}
        title={on ? "Desactivar el narrador" : "Activar el narrador: una voz lee la lección"}
        onClick={() => {
          if (on) stop();
          setOn(!on);
        }}
      >
        <span aria-hidden="true">{on ? "🔊" : "🔈"}</span> Narrador {on ? "activado" : "desactivado"}
      </button>
      {on && (
        <>
          {speaking ? (
            <button
              onClick={() => {
                if (reader.current) paused ? reader.current.resume() : reader.current.pause();
                else if (paused) speechSynthesis.resume();
                else speechSynthesis.pause();
                setPaused(!paused);
              }}
            >
              {paused ? "Seguir" : "Pausa"}
            </button>
          ) : (
            <button onClick={() => read()}>Leer otra vez</button>
          )}
          {speaking && <button onClick={stop}>Callar</button>}
          {voices.length + own.length > 1 && (
            <select aria-label="Voz" value={chosen} onChange={(e) => setVoiceName(e.target.value)}>
              {own.length > 0 && (
                <optgroup label="Voces de FretLab">
                  {own.map((v) => (
                    <option key={v.id} value={OWN + v.id}>
                      {v.label}
                    </option>
                  ))}
                </optgroup>
              )}
              {voices.length > 0 && (
                <optgroup label="De este navegador">
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          )}
          <select aria-label="Velocidad" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
            <option value={0.85}>Despacio</option>
            <option value={1}>Normal</option>
            <option value={1.15}>Rápido</option>
          </select>
          {voices.length + own.length === 0 && (
            <span className="muted">Sin voz en español en este navegador.</span>
          )}
          {notice && (
            <span className="muted" role="status">
              {notice}
            </span>
          )}
        </>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { usePreference } from "../preferences";
import { spanishVoices } from "../narration";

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
    return () => speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);
  function stop() {
    if (!supported) return;
    speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }
  function read() {
    if (!supported || !latest.current) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(latest.current);
    const voice = voices.find((v) => v.name === voiceName) ?? voices[0];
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
  }, [on, signature]);
  // Leaving the lesson silences the voice.
  useEffect(() => () => void (supported && speechSynthesis.cancel()), []);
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
                if (paused) speechSynthesis.resume();
                else speechSynthesis.pause();
                setPaused(!paused);
              }}
            >
              {paused ? "Seguir" : "Pausa"}
            </button>
          ) : (
            <button onClick={read}>Leer otra vez</button>
          )}
          {speaking && <button onClick={stop}>Callar</button>}
          {voices.length > 1 && (
            <select
              aria-label="Voz"
              value={voiceName || voices[0]?.name}
              onChange={(e) => setVoiceName(e.target.value)}
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
          <select aria-label="Velocidad" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
            <option value={0.85}>Despacio</option>
            <option value={1}>Normal</option>
            <option value={1.15}>Rápido</option>
          </select>
          {voices.length === 0 && <span className="muted">Sin voz en español en este navegador.</span>}
        </>
      )}
    </div>
  );
}

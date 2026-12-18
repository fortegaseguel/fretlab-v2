import { useState, type ReactNode } from "react";
type Id = "neck" | "tab" | "score";
const names: Record<Id, string> = { neck: "Mástil", tab: "Tablatura", score: "Partitura" };
export function Panels({
  neck,
  tab,
  score,
  storageKey = "fretlab.panels",
}: {
  neck: ReactNode;
  tab: ReactNode;
  score: ReactNode;
  storageKey?: string;
}) {
  const [visible, setVisible] = useState<Record<Id, boolean>>(() => {
      try {
        return {
          ...{ neck: true, tab: true, score: true },
          ...JSON.parse(localStorage.getItem(storageKey) || "{}"),
        };
      } catch {
        return { neck: true, tab: true, score: true };
      }
    }),
    [focus, setFocus] = useState<Id | null>(null);
  function toggle(id: Id) {
    const next = { ...visible, [id]: !visible[id] };
    setVisible(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    if (focus === id) setFocus(null);
  }
  const content = { neck, tab, score };
  return (
    <>
      <div className="panel-controls">
        {(Object.keys(names) as Id[]).map((id) => (
          <button
            key={id}
            className={visible[id] ? "selected" : ""}
            aria-pressed={visible[id]}
            onClick={() => toggle(id)}
          >
            {names[id]}
          </button>
        ))}
        {focus && <button onClick={() => setFocus(null)}>Salir de enfoque</button>}
        <button
          onClick={() => {
            const next = { neck: true, tab: true, score: true };
            setVisible(next);
            setFocus(null);
            localStorage.setItem(storageKey, JSON.stringify(next));
          }}
        >
          Todo
        </button>
      </div>
      <div className="instrument-panels">
        {(Object.keys(names) as Id[]).map((id) =>
          visible[id] && (!focus || focus === id) ? (
            <div className={"instrument-panel panel-" + id} key={id}>
              <div className="panel-heading">
                <strong>{names[id]}</strong>
                <div>
                  <button
                    onClick={() => setFocus(focus === id ? null : id)}
                    aria-label={"Enfocar " + names[id]}
                  >
                    {focus === id ? "Restaurar" : "Ampliar"}
                  </button>
                  <button onClick={() => toggle(id)} aria-label={"Ocultar " + names[id]}>
                    ×
                  </button>
                </div>
              </div>
              <div className="panel-content">{content[id]}</div>
            </div>
          ) : null,
        )}
      </div>
    </>
  );
}

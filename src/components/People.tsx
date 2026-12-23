import { useEffect, useRef, useState } from "react";
import { deletePerson, people, type Person } from "../account";
import { Visits } from "./Visits";

const day = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

/** The accounts of FretLab, for whoever manages it. */
export function People({ me, onClose }: { me: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [list, setList] = useState<Person[] | null>(null);
  const [asked, setAsked] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState("");
  const load = () =>
    people().then(setList, () =>
      setFailed("No puedo leer las cuentas. Cierra y prueba otra vez en un momento."),
    );
  useEffect(() => {
    dialog.current?.showModal();
    void load();
  }, []);
  async function remove(person: Person) {
    setBusy(true);
    setFailed("");
    setNotice("");
    const wrong = await deletePerson(person.id);
    if (wrong) setFailed(wrong);
    else setNotice(`La cuenta de ${person.name} ya no existe.`);
    await load();
    setAsked("");
    setBusy(false);
  }
  return (
    <dialog
      ref={dialog}
      className="account-dialog people"
      aria-labelledby="people-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className="account-fields">
        <Visits />
        <h2 id="people-title">Usuarios{list && ` (${list.length})`}</h2>
        {failed && <p role="alert">{failed}</p>}
        <p role="status" className="muted" hidden={!notice}>
          {notice}
        </p>
        {!list && !failed && <p className="muted">Un momento…</p>}
        {list && (
          <ul>
            {list.map((p) => (
              <li key={p.id}>
                <div>
                  <strong>{p.name}</strong>
                  <span>{p.email || "Sin correo"}</span>
                  <span className="muted">
                    Desde el {day(p.created)} · {p.practised ? `guardó el ${day(p.practised)}` : "sin avance"}
                  </span>
                </div>
                {p.id === me ? (
                  <span className="muted">Eres tú</span>
                ) : asked === p.id ? (
                  <div className="people-sure">
                    <p>Se borran su cuenta, su avance y su biblioteca. No se puede deshacer.</p>
                    <button className="danger" disabled={busy} onClick={() => remove(p)}>
                      Sí, borrar a {p.name}
                    </button>
                    <button disabled={busy} onClick={() => setAsked("")}>
                      No
                    </button>
                  </div>
                ) : (
                  <button disabled={busy} aria-label={"Borrar a " + p.name} onClick={() => setAsked(p.id)}>
                    Borrar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="controls">
          <button onClick={() => dialog.current?.close()}>Cerrar</button>
        </div>
      </div>
    </dialog>
  );
}

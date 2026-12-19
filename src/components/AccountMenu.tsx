import { useEffect, useRef, useState } from "react";
import { answerGuest, deleteAccount, signOut, useAccount, type SyncState } from "../account";

export const loginUrl = "/api/auth/google";
const syncText: Record<SyncState, string> = {
  saved: "Tu avance está guardado en tu cuenta.",
  saving: "Guardando tu avance…",
  offline: "Sin conexión. Guardo aquí y lo envío cuando vuelva.",
  expired: "La sesión se cerró. Vuelve a entrar para seguir guardando.",
};
export function GoogleButton({ children = "Continuar con Google" }: { children?: string }) {
  return (
    <a className="google-button" href={loginUrl}>
      <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
        />
        <path
          fill="#34A853"
          d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
        />
        <path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z" />
        <path
          fill="#EA4335"
          d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
        />
      </svg>
      {children}
    </a>
  );
}

/** Signing in, or who is practising. Nothing appears where the server does not offer accounts. */
export function AccountMenu() {
  const { login, user, sync } = useAccount();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (!box.current?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current.contains(e.target as Node))
        box.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  if (!user)
    return login ? (
      <a className="account-enter" href={loginUrl} title="Entrar con Google">
        Entrar
      </a>
    ) : null;
  const run = async (action: () => Promise<boolean>, failed: string) => {
    setBusy(true);
    setNotice("");
    if (!(await action())) {
      setNotice(failed);
      setBusy(false);
    }
  };
  return (
    <details className="account-menu" ref={box} onToggle={() => setSure(false)}>
      <summary aria-label={"Cuenta de " + user.name} data-sync={sync}>
        <span aria-hidden="true">{[...user.name][0]?.toUpperCase()}</span>
      </summary>
      <div className="account-panel">
        <strong>{user.name}</strong>
        {user.email && <span className="muted">{user.email}</span>}
        <p role="status">{syncText[sync]}</p>
        {sync === "expired" && login && <GoogleButton>Volver a entrar</GoogleButton>}
        <button
          disabled={busy}
          onClick={() =>
            run(signOut, "Queda avance sin guardar y no llego al servidor. Prueba otra vez en un momento.")
          }
        >
          Cerrar sesión
        </button>
        {sure ? (
          <>
            <p>Se borran tu cuenta, tu avance y tu biblioteca. No se puede deshacer.</p>
            <button
              className="danger"
              disabled={busy}
              onClick={() =>
                run(deleteAccount, "No se pudo borrar la cuenta. Prueba otra vez en un momento.")
              }
            >
              Sí, borrar todo
            </button>
            <button onClick={() => setSure(false)}>No, seguir aquí</button>
          </>
        ) : (
          <button className="link" onClick={() => setSure(true)}>
            Borrar mi cuenta
          </button>
        )}
        {notice && <p role="alert">{notice}</p>}
      </div>
    </details>
  );
}

/** Asked once, when somebody signs in on a device where there was practice without an account. */
export function GuestQuestion({ onDone }: { onDone: () => void }) {
  const { user, guest } = useAccount();
  const dialog = useRef<HTMLDialogElement>(null);
  const open = !!(user && guest);
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);
  if (!open) return null;
  const parts = [
    guest.steps && guest.steps + (guest.steps === 1 ? " paso practicado" : " pasos practicados"),
    guest.pieces && guest.pieces + (guest.pieces === 1 ? " pieza guardada" : " piezas guardadas"),
  ].filter(Boolean);
  const answer = (join: boolean) => {
    answerGuest(join);
    onDone();
  };
  return (
    <dialog
      ref={dialog}
      className="guest-question"
      aria-labelledby="guest-title"
      onCancel={(e) => e.preventDefault()}
    >
      <h2 id="guest-title">Hola, {user.name.split(" ")[0]}. ¿Esto es tuyo?</h2>
      <p>En este dispositivo hay {parts.join(" y ")} sin cuenta.</p>
      <p className="muted">Si es tuyo, lo sumo a lo que ya tengas. Si es de otra persona, se queda aparte.</p>
      <div className="controls">
        <button className="primary" onClick={() => answer(true)}>
          Es mío, súmalo
        </button>
        <button onClick={() => answer(false)}>Dejarlo aparte</button>
      </div>
    </dialog>
  );
}

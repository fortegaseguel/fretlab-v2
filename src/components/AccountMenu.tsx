import { useEffect, useRef, useState } from "react";
import { answerGuest, deleteAccount, enter, signOut, useAccount, type SyncState } from "../account";

const loginUrl = "/api/auth/google";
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

const OPEN = "fretlab:enter";
export const openLogin = (kind: "login" | "register" = "login") =>
  window.dispatchEvent(new CustomEvent(OPEN, { detail: kind }));
/** User name and password, to enter or to create the account. */
export function LoginDialog() {
  const { google, invite } = useAccount();
  const dialog = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState<"login" | "register">("login");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    const show = (e: Event) => {
      setKind((e as CustomEvent<"login" | "register">).detail);
      setProblem("");
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);
  const creating = kind === "register";
  return (
    <dialog
      ref={dialog}
      className="account-dialog"
      aria-labelledby="login-title"
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setBusy(true);
          setProblem("");
          const wrong = await enter(
            kind,
            String(data.get("username")).trim(),
            String(data.get("password")),
            creating && invite ? String(data.get("invite")).trim() : undefined,
          );
          if (!wrong) return;
          setProblem(wrong);
          setBusy(false);
        }}
      >
        <h2 id="login-title">{creating ? "Crea tu cuenta" : "Entra en tu cuenta"}</h2>
        <p className="muted">
          {creating
            ? "Con un usuario y una contraseña, tu avance queda guardado aparte del de los demás."
            : "Sigue donde lo dejaste, en este dispositivo o en otro."}
        </p>
        <label>
          Usuario
          <input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            minLength={creating ? 3 : undefined}
            maxLength={24}
          />
        </label>
        <label>
          Contraseña
          <input
            name="password"
            type={visible ? "text" : "password"}
            autoComplete={creating ? "new-password" : "current-password"}
            required
            minLength={creating ? 8 : undefined}
            maxLength={200}
          />
        </label>
        {creating && invite && (
          <label>
            Código de invitación
            <input name="invite" autoComplete="off" autoCapitalize="none" spellCheck={false} required />
          </label>
        )}
        <label className="show-password">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
          Ver la contraseña
        </label>
        {creating && (
          <p className="muted">
            {invite && "Para crear una cuenta hace falta una invitación. Sin cuenta puedes practicar igual. "}
            Mínimo 8 caracteres. Usa una que no tengas en otros sitios y guárdala: no pido correo, así que no
            puedo enviarte otra.
          </p>
        )}
        {problem && <p role="alert">{problem}</p>}
        <div className="controls">
          <button className="primary" disabled={busy}>
            {busy ? "Un momento…" : creating ? "Crear cuenta" : "Entrar"}
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Cancelar
          </button>
        </div>
        <button
          type="button"
          className="link"
          onClick={() => {
            setKind(creating ? "login" : "register");
            setProblem("");
          }}
        >
          {creating ? "Ya tengo cuenta" : "No tengo cuenta: crear una"}
        </button>
        {google && <GoogleButton />}
      </form>
    </dialog>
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
      <button className="account-enter" onClick={() => openLogin()}>
        Entrar
      </button>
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
        {sync === "expired" && login && <button onClick={() => openLogin()}>Volver a entrar</button>}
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
      className="account-dialog guest-question"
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

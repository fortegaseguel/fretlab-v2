import { Component, type ReactNode } from "react";

/** A failure in one space must not leave the whole app blank: the menu stays and offers a way out. */
export class ErrorBoundary extends Component<
  { children: ReactNode; onHome: () => void },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="lesson-card" role="alert">
        <h1>Esta pantalla ha fallado</h1>
        <p>Tu progreso y tus piezas guardadas siguen en este navegador.</p>
        <p className="muted">{this.state.error.message}</p>
        <div className="controls">
          <button
            className="primary"
            onClick={() => {
              this.setState({ error: null });
              this.props.onHome();
            }}
          >
            Volver al índice
          </button>
          <button onClick={() => window.location.reload()}>Recargar</button>
        </div>
      </section>
    );
  }
}

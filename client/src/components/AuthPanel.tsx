import { useState, type FormEvent } from "react";
import { api, setAuthToken } from "../api/client";
import type { AuthUser } from "../types";

type Props = {
  onAuthenticated: (user: AuthUser) => void;
};

export default function AuthPanel({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = mode === "register"
        ? await api.register({ username, email, password })
        : await api.login({ identifier, password });
      setAuthToken(response.token);
      onAuthenticated(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar el acceso.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-brand-panel">
        <div className="brand-mark large">♞</div>
        <p className="eyebrow">ESTRATEGIA · PACIENCIA · PRECISIÓN</p>
        <h1>Tu próxima gran partida empieza aquí.</h1>
        <p className="auth-intro">Un espacio para jugar ajedrez, guardar tus partidas y retomar cada movimiento.</p>
        <div className="mini-board" aria-hidden="true">
          {"♜♞♝♛♚♝♞♜♟♟♟♟♟♟♟♟································♙♙♙♙♙♙♙♙♖♘♗♕♔♗♘♖".split("").map((piece, index) => (
            <span key={index} className={(Math.floor(index / 8) + index % 8) % 2 === 0 ? "mini-light" : "mini-dark"}>{piece === "·" ? "" : piece}</span>
          ))}
        </div>
      </section>

      <section className="auth-card-wrap">
        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="eyebrow">AJEDREZ STUDIO</span>
            <h2>{mode === "login" ? "Bienvenido de nuevo" : "Crea tu cuenta"}</h2>
            <p>{mode === "login" ? "Ingresa para continuar tus partidas." : "Regístrate para guardar tu progreso."}</p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Tipo de acceso">
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Iniciar sesión</button>
            <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Registrarme</button>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === "register" ? (
              <>
                <label>Nombre de usuario
                  <input value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} maxLength={24} autoComplete="username" required placeholder="Ej. caballo_blanco" />
                </label>
                <label>Correo electrónico
                  <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required placeholder="tu@correo.com" />
                </label>
              </>
            ) : (
              <label>Usuario o correo electrónico
                <input value={identifier} onChange={(event) => setIdentifier(event.target.value)} autoComplete="username" required placeholder="Tu usuario o correo" />
              </label>
            )}
            <label>Contraseña
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={mode === "register" ? 8 : 1} maxLength={72} autoComplete={mode === "login" ? "current-password" : "new-password"} required placeholder={mode === "register" ? "Mínimo 8 caracteres" : "Tu contraseña"} />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button primary full" type="submit" disabled={busy}>{busy ? "Procesando…" : mode === "login" ? "Entrar al juego" : "Crear cuenta"}</button>
          </form>
          <p className="fine-print">Tus partidas quedan asociadas a tu cuenta en esta instalación.</p>
        </div>
      </section>
    </main>
  );
}

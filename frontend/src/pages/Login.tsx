import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { ApiError } from "../api/client";

const MARKS = ["Intensidade", "Estratégia", "Execução", "Resultado", "Velocidade"];

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("pedro@agenciabrandcast.com.br");
  const [password, setPassword] = useState("brandcast123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível entrar agora.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bc-login">
      <div className="bc-login__art">
        <div className="bc-brand">
          <div className="bc-brand__logo">B</div>
          <div className="bc-brand__name" style={{ fontSize: 17 }}>
            Brandcast Flow
          </div>
        </div>

        <div>
          <h1 className="bc-login__phrase">
            A intensidade <span>distorce o tempo.</span>
          </h1>
          <p className="bc-login__sub">
            Organize clientes, tarefas e equipe em um fluxo de execução intensa.
          </p>
        </div>

        <div className="bc-login__marks">
          {MARKS.map((m) => (
            <span key={m} className="bc-login__mark">
              {m}
            </span>
          ))}
        </div>
      </div>

      <div className="bc-login__panel">
        <form className="bc-login__form" onSubmit={submit}>
          <div className="bc-eyebrow">Brandcast Flow</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, margin: "8px 0 4px", letterSpacing: "-0.03em" }}>
            Entre no fluxo
          </h2>
          <p style={{ color: "var(--text-soft)", fontSize: 14, marginBottom: 26 }}>
            Gestão interna de tarefas, clientes e execução.
          </p>

          <div className="bc-field">
            <label className="bc-label">E-mail</label>
            <input
              className="bc-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@agenciabrandcast.com.br"
              required
            />
          </div>

          <div className="bc-field">
            <label className="bc-label">Senha</label>
            <input
              className="bc-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div
              style={{
                background: "rgba(244,63,94,0.12)",
                border: "1px solid rgba(244,63,94,0.35)",
                color: "#fda4af",
                fontSize: 12.5,
                padding: "10px 13px",
                borderRadius: 10,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <button className="bc-btn bc-btn--primary bc-btn--block" disabled={busy}>
            {busy ? "Acelerando..." : "Entrar no fluxo →"}
          </button>

          <p style={{ fontSize: 11.5, color: "var(--text-mute)", marginTop: 18, textAlign: "center" }}>
            Acesso demo · pedro@agenciabrandcast.com.br · brandcast123
          </p>
        </form>
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { areaLabel, initials, priorityLabel } from "../lib/constants";
import type { TaskArea, TaskPriority } from "../lib/types";

/* Tela de carregamento */
export function Loading({ label = "Carregando..." }: { label?: string }) {
  return (
    <div className="bc-loading">
      <div className="bc-spinner" />
      <span>{label}</span>
    </div>
  );
}

/* Estado vazio */
export function Empty({ icon, title, hint }: { icon: string; title: string; hint?: string }) {
  return (
    <div className="bc-empty">
      <div className="bc-empty__icon">{icon}</div>
      <div style={{ fontWeight: 600, color: "var(--text-soft)" }}>{title}</div>
      {hint && <div style={{ fontSize: 12.5, marginTop: 6 }}>{hint}</div>}
    </div>
  );
}

/* Etiqueta de prioridade */
export function PriorityTag({ priority }: { priority: TaskPriority }) {
  return <span className={`bc-prio bc-prio--${priority}`}>{priorityLabel(priority)}</span>;
}

/* Badge de área */
export function AreaBadge({ area }: { area: TaskArea }) {
  return <span className="bc-badge bc-badge--area">{areaLabel(area)}</span>;
}

/* Avatar do responsável */
export function Avatar({
  name,
  accent,
  size = "sm",
}: {
  name: string;
  accent: string;
  size?: "sm" | "xs";
}) {
  return (
    <div
      className={`bc-avatar ${size === "xs" ? "bc-avatar--xs" : ""}`}
      style={{ background: `linear-gradient(135deg, ${accent}, ${accent}99)` }}
      title={name}
    >
      {initials(name)}
    </div>
  );
}

/* Modal */
export function Modal({
  title,
  subtitle,
  onClose,
  children,
  wide,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="bc-overlay" onClick={onClose}>
      <div
        className={`bc-modal ${wide ? "bc-modal--wide" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bc-modal__head">
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em" }}>{title}</h3>
            {subtitle && (
              <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 4 }}>{subtitle}</p>
            )}
          </div>
          <button className="bc-modal__close" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* Cabeçalho de página */
export function PageHead({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="bc-pagehead bc-fade-in">
      <div>
        <div className="bc-eyebrow">{eyebrow}</div>
        <h1 className="bc-title" style={{ marginTop: 8 }}>
          {title}
        </h1>
        <p className="bc-subtitle">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

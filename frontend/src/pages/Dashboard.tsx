import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useToast } from "../components/Toast";
import { AreaBadge, Avatar, Empty, Loading, PageHead, PriorityTag } from "../components/ui";
import { areaLabel } from "../lib/constants";
import type { Report, Task } from "../lib/types";

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [report, setReport] = useState<Report | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get<Report>("/reports"), api.get<Task[]>("/tasks")])
      .then(([r, t]) => {
        setReport(r);
        setTasks(t);
      })
      .catch((e) => toast(e.message, "danger"))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading || !report) return <Loading label="Montando o painel de execução..." />;

  const now = Date.now();
  const attention = tasks
    .filter((t) => t.status !== "concluido")
    .filter(
      (t) =>
        t.priority === "urgente" ||
        (t.due_date && new Date(t.due_date).getTime() < now),
    )
    .slice(0, 6);

  const maxArea = Math.max(1, ...report.by_area.map((a) => a.count));

  const metrics = [
    { label: "Tarefas em aberto", value: report.open_tasks, hint: "Em ritmo de entrega", icon: "▦" },
    { label: "Prazo estourado", value: report.overdue_tasks, hint: "Hora de agir", icon: "⚠" },
    { label: "Aguardando cliente", value: report.waiting_client, hint: "Esperando validação", icon: "⏳" },
    { label: "Concluídas", value: report.done_tasks, hint: "Finalizadas com intensidade", icon: "✓" },
  ];

  return (
    <>
      <PageHead
        eyebrow={`Olá, ${user?.name.split(" ")[0]} · Brandcast Flow`}
        title={<span className="bc-gradient-text">Execução em alta escala.</span>}
        subtitle="Transforme briefings em tarefas, tarefas em entregas e entregas em resultado."
        action={
          <Link to="/briefings" className="bc-btn bc-btn--primary">
            + Novo briefing
          </Link>
        }
      />

      <div className="bc-metrics bc-fade-in">
        {metrics.map((m) => (
          <div key={m.label} className="bc-metric">
            <span className="bc-metric__icon">{m.icon}</span>
            <div className="bc-metric__label">{m.label}</div>
            <div className="bc-metric__value">{m.value}</div>
            <div className="bc-metric__hint">{m.hint}</div>
          </div>
        ))}
      </div>

      <div className="bc-grid-2 bc-fade-in" style={{ marginTop: 18 }}>
        <div className="bc-card bc-card--pad">
          <div className="bc-section-title">Demandas que precisam de atenção</div>
          <div className="bc-section-sub">
            Tarefas urgentes ou com prazo estourado. Aja antes que travem o fluxo.
          </div>
          {attention.length === 0 ? (
            <Empty icon="✓" title="Nada pegando fogo" hint="O time está no controle do ritmo." />
          ) : (
            attention.map((t) => (
              <div className="bc-row" key={t.id}>
                <PriorityTag priority={t.priority} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{t.title}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-mute)" }}>
                    {t.client?.name ?? "Sem cliente"}
                  </div>
                </div>
                <AreaBadge area={t.area} />
              </div>
            ))
          )}
          <Link
            to="/kanban"
            className="bc-btn bc-btn--ghost bc-btn--sm bc-btn--block"
            style={{ marginTop: 14 }}
          >
            Abrir o Kanban →
          </Link>
        </div>

        <div className="bc-card bc-card--pad">
          <div className="bc-section-title">Volume de execução por área</div>
          <div className="bc-section-sub">Onde a operação está concentrando energia agora.</div>
          {report.by_area.length === 0 ? (
            <Empty icon="▤" title="Sem carga distribuída" />
          ) : (
            report.by_area.map((a) => (
              <div className="bc-row" key={a.area}>
                <span style={{ fontSize: 12.5, width: 120, fontWeight: 500 }}>
                  {areaLabel(a.area)}
                </span>
                <div className="bc-bar">
                  <div className="bc-bar__fill" style={{ width: `${(a.count / maxArea) * 100}%` }} />
                </div>
                <span style={{ fontSize: 12, color: "var(--text-soft)", width: 24, textAlign: "right" }}>
                  {a.count}
                </span>
              </div>
            ))
          )}

          <div className="bc-section-title" style={{ marginTop: 22 }}>
            Equipe em alta performance
          </div>
          <div className="bc-section-sub">Carga atual de cada pessoa do time.</div>
          {report.team.slice(0, 4).map((member) => (
            <div className="bc-row" key={member.name}>
              <Avatar name={member.name} accent={member.accent} size="xs" />
              <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{member.name}</span>
              <span style={{ fontSize: 11.5, color: "var(--text-soft)" }}>
                {member.open_tasks} em aberto · {member.done_tasks} concluídas
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useToast } from "../components/Toast";
import { Avatar, Empty, Loading, PageHead } from "../components/ui";
import { areaLabel } from "../lib/constants";
import type { Report } from "../lib/types";

function Bars({
  rows,
  labelKey,
}: {
  rows: { label: string; count: number }[];
  labelKey: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (rows.length === 0) return <Empty icon="▤" title={`Sem ${labelKey}`} />;
  return (
    <>
      {rows.map((r) => (
        <div className="bc-row" key={r.label}>
          <span style={{ fontSize: 12.5, width: 130, fontWeight: 500 }}>{r.label}</span>
          <div className="bc-bar">
            <div className="bc-bar__fill" style={{ width: `${(r.count / max) * 100}%` }} />
          </div>
          <span style={{ fontSize: 12, color: "var(--text-soft)", width: 24, textAlign: "right" }}>
            {r.count}
          </span>
        </div>
      ))}
    </>
  );
}

export default function Reports() {
  const toast = useToast();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Report>("/reports")
      .then(setReport)
      .catch((e) => toast(e.message, "danger"))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading || !report) return <Loading label="Consolidando a performance..." />;

  const completion =
    report.total_tasks > 0 ? Math.round((report.done_tasks / report.total_tasks) * 100) : 0;

  const metrics = [
    { label: "Tarefas no fluxo", value: report.total_tasks, hint: "Volume total da operação" },
    { label: "Taxa de conclusão", value: `${completion}%`, hint: "Entregas sobre o total" },
    { label: "Gargalos da semana", value: report.overdue_tasks, hint: "Prazo estourado" },
    { label: "Demandas urgentes", value: report.urgent_tasks, hint: "Precisam de atenção" },
  ];

  return (
    <>
      <PageHead
        eyebrow="Visão de performance operacional"
        title="Relatórios"
        subtitle="Os números do fluxo da Brandcast: gargalos, volume por cliente e equipe em alta performance."
      />

      <div className="bc-metrics bc-fade-in">
        {metrics.map((m) => (
          <div key={m.label} className="bc-metric">
            <div className="bc-metric__label">{m.label}</div>
            <div className="bc-metric__value">{m.value}</div>
            <div className="bc-metric__hint">{m.hint}</div>
          </div>
        ))}
      </div>

      <div className="bc-grid-2 bc-fade-in" style={{ marginTop: 18 }}>
        <div className="bc-card bc-card--pad">
          <div className="bc-section-title">Fluxo por status</div>
          <div className="bc-section-sub">Onde as tarefas estão paradas no momento.</div>
          <Bars
            rows={report.by_status.map((s) => ({ label: s.label, count: s.count }))}
            labelKey="status"
          />
        </div>

        <div className="bc-card bc-card--pad">
          <div className="bc-section-title">Volume de execução por área</div>
          <div className="bc-section-sub">Demandas em aberto distribuídas pelas áreas.</div>
          <Bars
            rows={report.by_area.map((a) => ({ label: areaLabel(a.area), count: a.count }))}
            labelKey="área"
          />
        </div>

        <div className="bc-card bc-card--pad">
          <div className="bc-section-title">Clientes com maior volume de execução</div>
          <div className="bc-section-sub">Onde a operação está mais intensa.</div>
          <Bars
            rows={report.by_client.map((c) => ({ label: c.client, count: c.count }))}
            labelKey="cliente"
          />
        </div>

        <div className="bc-card bc-card--pad">
          <div className="bc-section-title">Equipe em alta performance</div>
          <div className="bc-section-sub">Carga e entregas de cada pessoa do time.</div>
          {report.team.length === 0 ? (
            <Empty icon="❖" title="Sem equipe cadastrada" />
          ) : (
            report.team.map((m) => (
              <div className="bc-row" key={m.name}>
                <Avatar name={m.name} accent={m.accent} size="xs" />
                <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{m.name}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "var(--lilac)",
                    background: "rgba(139,92,246,0.14)",
                    border: "1px solid var(--line-purple)",
                    borderRadius: 999,
                    padding: "3px 10px",
                  }}
                >
                  {m.open_tasks} em aberto
                </span>
                <span style={{ fontSize: 11.5, color: "var(--text-mute)", width: 90, textAlign: "right" }}>
                  {m.done_tasks} concluídas
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

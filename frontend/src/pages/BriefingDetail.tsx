import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useToast } from "../components/Toast";
import { AreaBadge, Empty, Loading, PageHead, PriorityTag } from "../components/ui";
import { areaLabel } from "../lib/constants";
import type { Briefing, GeneratedTask, GenerationResult } from "../lib/types";

export default function BriefingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [plan, setPlan] = useState<GeneratedTask[] | null>(null);
  const [source, setSource] = useState<"ia" | "fallback">("ia");

  useEffect(() => {
    api
      .get<Briefing>(`/briefings/${id}`)
      .then(setBriefing)
      .catch((e) => toast(e.message, "danger"))
      .finally(() => setLoading(false));
  }, [id, toast]);

  async function generate() {
    setGenerating(true);
    try {
      const result = await api.post<GenerationResult>(`/briefings/${id}/generate`);
      setPlan(result.tasks);
      setSource(result.source);
      toast(
        result.source === "ia"
          ? "Plano de execução gerado pela IA."
          : "Plano base gerado (configure a chave da IA para o plano completo).",
      );
    } catch (e) {
      toast((e as Error).message, "danger");
    } finally {
      setGenerating(false);
    }
  }

  function removeTask(index: number) {
    setPlan((p) => (p ? p.filter((_, i) => i !== index) : p));
  }

  async function confirmPlan() {
    if (!plan || plan.length === 0) return;
    setSaving(true);
    try {
      await api.post(`/briefings/${id}/tasks`, { tasks: plan });
      toast("Briefing transformado em execução. As tarefas estão no Kanban.");
      navigate("/kanban");
    } catch (e) {
      toast((e as Error).message, "danger");
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Abrindo o briefing..." />;
  if (!briefing)
    return <Empty icon="✦" title="Briefing não encontrado" hint="Ele pode ter saído do fluxo." />;

  const grouped = plan
    ? plan.reduce<Record<string, { task: GeneratedTask; index: number }[]>>((acc, task, index) => {
        (acc[task.area] ??= []).push({ task, index });
        return acc;
      }, {})
    : {};

  return (
    <>
      <PageHead
        eyebrow="Briefing Estratégico"
        title={briefing.title}
        subtitle="Da informação à execução: transforme o contexto do cliente em tarefas práticas para o time."
        action={
          <Link to="/briefings" className="bc-btn bc-btn--ghost">
            ← Briefings
          </Link>
        }
      />

      <div className="bc-grid-2 bc-fade-in" style={{ gridTemplateColumns: "1.1fr 0.9fr" }}>
        <div className="bc-card bc-card--pad">
          <div className="bc-section-title">Contexto do cliente</div>
          <div className="bc-section-sub">
            {briefing.client?.name ?? "Sem cliente vinculado"}
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--text-soft)", whiteSpace: "pre-wrap" }}>
            {briefing.content}
          </p>
        </div>

        <div className="bc-card bc-card--pad" style={{ display: "flex", flexDirection: "column" }}>
          <div className="bc-section-title">Transformar briefing em execução</div>
          <div className="bc-section-sub">
            A IA organiza o briefing em tarefas práticas, separadas por área, para acelerar a
            operação.
          </div>
          <div
            style={{
              flex: 1,
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              padding: "20px 0",
            }}
          >
            <div>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: "var(--grad-purple)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 26,
                  margin: "0 auto 16px",
                  boxShadow: "var(--shadow-purple)",
                }}
              >
                ✦
              </div>
              {generating ? (
                <div style={{ color: "var(--text-soft)", fontSize: 13 }}>
                  <span className="bc-ia-pulse" /> A IA está organizando a execução...
                </div>
              ) : (
                <div style={{ fontSize: 12.5, color: "var(--text-mute)", maxWidth: 260 }}>
                  Da estratégia aos anúncios, do criativo à gestão de clientes.
                </div>
              )}
            </div>
          </div>
          <button
            className="bc-btn bc-btn--primary bc-btn--block"
            onClick={generate}
            disabled={generating}
          >
            {generating ? "Gerando plano..." : "Gerar tarefas com IA"}
          </button>
        </div>
      </div>

      {plan && (
        <div className="bc-fade-in" style={{ marginTop: 26 }}>
          <div className="bc-eyebrow">{source === "ia" ? "Gerado com IA" : "Plano base"}</div>
          <h2 className="bc-title" style={{ fontSize: 24, marginTop: 6 }}>
            Plano de execução gerado
          </h2>
          <p className="bc-subtitle">
            A IA organizou o briefing em tarefas práticas para acelerar a operação. Revise e
            transforme em execução.
          </p>

          {plan.length === 0 ? (
            <Empty icon="✦" title="Nenhuma tarefa no plano" hint="Gere o plano novamente." />
          ) : (
            <div style={{ marginTop: 18 }}>
              {Object.entries(grouped).map(([area, items]) => (
                <div key={area} style={{ marginBottom: 22 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 12,
                    }}
                  >
                    <AreaBadge area={area as GeneratedTask["area"]} />
                    <span style={{ fontSize: 12, color: "var(--text-mute)" }}>
                      {items.length} {items.length === 1 ? "tarefa" : "tarefas"}
                    </span>
                  </div>
                  <div className="bc-genplan">
                    {items.map(({ task, index }) => (
                      <div key={index} className="bc-gentask">
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <PriorityTag priority={task.priority} />
                          <button
                            onClick={() => removeTask(index)}
                            style={{
                              fontSize: 11,
                              color: "var(--text-mute)",
                              border: "1px solid var(--line)",
                              borderRadius: 7,
                              padding: "2px 8px",
                            }}
                          >
                            Remover
                          </button>
                        </div>
                        <div className="bc-gentask__title">{task.title}</div>
                        <div className="bc-gentask__desc">{task.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div
                className="bc-card bc-card--pad"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>
                    {plan.length} {plan.length === 1 ? "tarefa pronta" : "tarefas prontas"} para o
                    Kanban
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-mute)", marginTop: 2 }}>
                    {Object.keys(grouped).map(areaLabel).join(" · ")}
                  </div>
                </div>
                <button
                  className="bc-btn bc-btn--primary"
                  onClick={confirmPlan}
                  disabled={saving}
                >
                  {saving ? "Enviando..." : "Transformar em execução →"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

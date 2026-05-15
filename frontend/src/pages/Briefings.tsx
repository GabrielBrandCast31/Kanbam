import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useToast } from "../components/Toast";
import { Empty, Loading, Modal, PageHead } from "../components/ui";
import type { Briefing, Client } from "../lib/types";

export default function Briefings() {
  const toast = useToast();
  const navigate = useNavigate();
  const [briefings, setBriefings] = useState<Briefing[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [clientId, setClientId] = useState("");

  useEffect(() => {
    Promise.all([api.get<Briefing[]>("/briefings"), api.get<Client[]>("/clients")])
      .then(([b, c]) => {
        setBriefings(b);
        setClients(c);
      })
      .catch((e) => toast(e.message, "danger"))
      .finally(() => setLoading(false));
  }, [toast]);

  async function create() {
    if (!title.trim() || !content.trim()) return;
    try {
      const created = await api.post<Briefing>("/briefings", {
        title: title.trim(),
        content: content.trim(),
        client_id: clientId === "" ? null : Number(clientId),
      });
      toast("Briefing registrado. Pronto para virar ação.");
      setCreating(false);
      setTitle("");
      setContent("");
      setClientId("");
      navigate(`/briefings/${created.id}`);
    } catch (e) {
      toast((e as Error).message, "danger");
    }
  }

  if (loading) return <Loading label="Carregando briefings..." />;

  return (
    <>
      <PageHead
        eyebrow="Da informação à execução"
        title="Briefing Estratégico"
        subtitle="Transforme o contexto do cliente em tarefas práticas para o time. O briefing é o ponto de partida da execução intensa."
        action={
          <button className="bc-btn bc-btn--primary" onClick={() => setCreating(true)}>
            + Novo briefing
          </button>
        }
      />

      {briefings.length === 0 ? (
        <Empty
          icon="✦"
          title="Nenhum briefing registrado"
          hint="Registre o primeiro e transforme o contexto do cliente em execução."
        />
      ) : (
        <div className="bc-brief-list bc-fade-in">
          {briefings.map((b) => (
            <div
              key={b.id}
              className="bc-brief"
              role="button"
              onClick={() => navigate(`/briefings/${b.id}`)}
            >
              <div
                className="bc-avatar"
                style={{ background: "var(--grad-purple)", width: 44, height: 44, fontSize: 17 }}
              >
                ✦
              </div>
              <div className="bc-brief__body">
                <div className="bc-brief__title">{b.title}</div>
                <div className="bc-brief__excerpt">{b.content}</div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 12, color: "var(--purple-bright)", fontWeight: 600 }}>
                  {b.client?.name ?? "Sem cliente"}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-mute)", marginTop: 3 }}>
                  {b.task_count > 0
                    ? `${b.task_count} tarefas geradas`
                    : b.status === "convertido"
                      ? "Convertido"
                      : "Aguardando conversão"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {creating && (
        <Modal
          title="Briefing Estratégico"
          subtitle="Da informação à execução: registre o contexto do cliente."
          onClose={() => setCreating(false)}
        >
          <div className="bc-field">
            <label className="bc-label">Título do briefing</label>
            <input
              className="bc-input"
              value={title}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Escala de captação — Studio Nova"
            />
          </div>
          <div className="bc-field">
            <label className="bc-label">Cliente</label>
            <select
              className="bc-select"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              <option value="">Sem cliente vinculado</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="bc-field">
            <label className="bc-label">Contexto do cliente</label>
            <textarea
              className="bc-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Objetivos, público, orçamento, diferenciais, desafios..."
            />
          </div>
          <button className="bc-btn bc-btn--primary bc-btn--block" onClick={create}>
            Registrar briefing
          </button>
        </Modal>
      )}
    </>
  );
}

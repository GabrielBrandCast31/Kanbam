import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useToast } from "../components/Toast";
import { Empty, Loading, Modal, PageHead } from "../components/ui";
import type { Client } from "../lib/types";

const STATUS_OPTIONS = [
  { key: "ativo", label: "Ativo" },
  { key: "onboarding", label: "Onboarding" },
  { key: "pausado", label: "Pausado" },
];

export default function Clients() {
  const toast = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Client | null>(null);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState("");
  const [segment, setSegment] = useState("");
  const [status, setStatus] = useState("ativo");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    api
      .get<Client[]>("/clients")
      .then(setClients)
      .catch((e) => toast(e.message, "danger"))
      .finally(() => setLoading(false));
  }, [toast]);

  function openCreate() {
    setName("");
    setSegment("");
    setStatus("ativo");
    setNotes("");
    setCreating(true);
  }

  function openEdit(client: Client) {
    setName(client.name);
    setSegment(client.segment);
    setStatus(client.status);
    setNotes(client.notes);
    setEditing(client);
  }

  async function save() {
    if (!name.trim()) return;
    const payload = { name: name.trim(), segment: segment.trim(), status, notes: notes.trim() };
    try {
      if (editing) {
        const updated = await api.put<Client>(`/clients/${editing.id}`, payload);
        setClients((prev) => prev.map((c) => (c.id === editing.id ? updated : c)));
        toast("Cliente atualizado no fluxo da Brandcast.");
        setEditing(null);
      } else {
        const created = await api.post<Client>("/clients", payload);
        setClients((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        toast("Cliente salvo no fluxo da Brandcast.");
        setCreating(false);
      }
    } catch (e) {
      toast((e as Error).message, "danger");
    }
  }

  async function remove() {
    if (!editing) return;
    try {
      await api.del(`/clients/${editing.id}`);
      setClients((prev) => prev.filter((c) => c.id !== editing.id));
      toast("Cliente removido do fluxo.");
      setEditing(null);
    } catch (e) {
      toast((e as Error).message, "danger");
    }
  }

  if (loading) return <Loading label="Carregando clientes..." />;

  return (
    <>
      <PageHead
        eyebrow="Carteira Brandcast"
        title="Clientes"
        subtitle="Quem move a operação. Cada cliente é um fluxo de execução intensa em andamento."
        action={
          <button className="bc-btn bc-btn--primary" onClick={openCreate}>
            + Novo cliente
          </button>
        }
      />

      {clients.length === 0 ? (
        <Empty icon="❖" title="Nenhum cliente no fluxo" hint="Cadastre o primeiro cliente da carteira." />
      ) : (
        <div className="bc-grid-3 bc-fade-in">
          {clients.map((c) => (
            <div key={c.id} className="bc-client" role="button" onClick={() => openEdit(c)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div className="bc-client__name">{c.name}</div>
                  <div className="bc-client__seg">{c.segment || "Segmento não definido"}</div>
                </div>
                <span className="bc-badge bc-badge--area" style={{ textTransform: "capitalize" }}>
                  {c.status}
                </span>
              </div>
              {c.notes && (
                <p
                  style={{
                    fontSize: 12,
                    color: "var(--text-soft)",
                    marginTop: 12,
                    lineHeight: 1.5,
                  }}
                >
                  {c.notes}
                </p>
              )}
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: "1px solid var(--line)",
                  fontSize: 12,
                  color: "var(--purple-bright)",
                  fontWeight: 600,
                }}
              >
                {c.open_tasks} {c.open_tasks === 1 ? "tarefa em execução" : "tarefas em execução"}
              </div>
            </div>
          ))}
        </div>
      )}

      {(creating || editing) && (
        <Modal
          title={editing ? "Editar cliente" : "Novo cliente"}
          subtitle="Cliente salvo no fluxo da Brandcast."
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        >
          <div className="bc-field">
            <label className="bc-label">Nome do cliente</label>
            <input
              className="bc-input"
              value={name}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Studio Nova"
            />
          </div>
          <div className="bc-grid-2">
            <div className="bc-field">
              <label className="bc-label">Segmento</label>
              <input
                className="bc-input"
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                placeholder="Ex: Beleza & Estética"
              />
            </div>
            <div className="bc-field">
              <label className="bc-label">Status</label>
              <select className="bc-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="bc-field">
            <label className="bc-label">Notas estratégicas</label>
            <textarea
              className="bc-textarea"
              style={{ minHeight: 80 }}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contexto, foco e objetivos do cliente."
            />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="bc-btn bc-btn--primary" style={{ flex: 1 }} onClick={save}>
              {editing ? "Salvar cliente" : "Salvar cliente"}
            </button>
            {editing && (
              <button className="bc-btn bc-btn--ghost" onClick={remove}>
                Excluir
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

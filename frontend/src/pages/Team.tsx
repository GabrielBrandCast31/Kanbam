import { useEffect, useState } from "react";
import { api, ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useToast } from "../components/Toast";
import { Avatar, Empty, Loading, Modal, PageHead } from "../components/ui";
import type { User } from "../lib/types";

const ACCENT_OPTIONS = [
  "#8B5CF6",
  "#A78BFA",
  "#38BDF8",
  "#F472B6",
  "#34D399",
  "#FB923C",
  "#F43F5E",
  "#FACC15",
];

interface FormState {
  name: string;
  email: string;
  password: string;
  role: string;
  accent: string;
  is_admin: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  email: "",
  password: "",
  role: "",
  accent: ACCENT_OPTIONS[0],
  is_admin: false,
};

export default function Team() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<User[]>("/users")
      .then(setMembers)
      .catch((e) => toast(e.message, "danger"))
      .finally(() => setLoading(false));
  }, [toast]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setError("");
    setCreating(true);
  }

  function openEdit(member: User) {
    setForm({
      name: member.name,
      email: member.email,
      password: "",
      role: member.role,
      accent: member.accent,
      is_admin: member.is_admin,
    });
    setError("");
    setEditing(member);
  }

  function closeModal() {
    setCreating(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function save() {
    setError("");
    if (!form.name.trim() || !form.email.trim()) {
      setError("Preencha nome e e-mail do funcionário.");
      return;
    }
    if (!editing && form.password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (editing && form.password.length > 0 && form.password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const payload: Partial<FormState> = {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role.trim(),
          accent: form.accent,
          is_admin: form.is_admin,
        };
        if (form.password) payload.password = form.password;
        const updated = await api.put<User>(`/users/${editing.id}`, payload);
        setMembers((prev) =>
          prev.map((m) => (m.id === editing.id ? updated : m)).sort((a, b) => a.name.localeCompare(b.name)),
        );
        toast("Funcionário atualizado no fluxo.");
      } else {
        const created = await api.post<User>("/users", {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role.trim() || "Time Brandcast",
          accent: form.accent,
          is_admin: form.is_admin,
        });
        setMembers((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        toast("Funcionário cadastrado. Pronto para assumir tarefas.");
      }
      closeModal();
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Não foi possível salvar agora.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!editing) return;
    if (editing.id === me?.id) {
      setError("Você não pode se remover do fluxo.");
      return;
    }
    if (!confirm(`Remover ${editing.name} do fluxo da Brandcast?`)) return;
    setSaving(true);
    try {
      await api.del(`/users/${editing.id}`);
      setMembers((prev) => prev.filter((m) => m.id !== editing.id));
      toast("Funcionário removido do fluxo.");
      closeModal();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Não foi possível remover.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Carregando a equipe..." />;

  if (!me?.is_admin) {
    return (
      <>
        <PageHead
          eyebrow="Equipe Brandcast"
          title="Acesso restrito"
          subtitle="Apenas administradores cadastram e gerenciam a equipe."
        />
        <Empty
          icon="🔒"
          title="Você não tem acesso a essa área"
          hint="Peça para um admin liberar seu acesso de gestão."
        />
      </>
    );
  }

  return (
    <>
      <PageHead
        eyebrow="Equipe Brandcast"
        title="Funcionários no fluxo"
        subtitle="Cadastre funcionários para assumir tarefas no Kanban. Cada acesso é um operador da execução intensa."
        action={
          <button className="bc-btn bc-btn--primary" onClick={openCreate}>
            + Cadastrar funcionário
          </button>
        }
      />

      {members.length === 0 ? (
        <Empty icon="❖" title="Nenhum funcionário cadastrado" hint="Cadastre o primeiro do time." />
      ) : (
        <div className="bc-grid-3 bc-fade-in">
          {members.map((m) => (
            <div key={m.id} className="bc-client" role="button" onClick={() => openEdit(m)}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <Avatar name={m.name} accent={m.accent} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="bc-client__name">{m.name}</div>
                  <div className="bc-client__seg">{m.role}</div>
                </div>
                {m.is_admin && (
                  <span
                    className="bc-prio bc-prio--media"
                    style={{ flexShrink: 0 }}
                    title="Administrador"
                  >
                    Admin
                  </span>
                )}
              </div>
              <div
                style={{
                  marginTop: 12,
                  paddingTop: 12,
                  borderTop: "1px solid var(--line)",
                  fontSize: 12,
                  color: "var(--text-soft)",
                  wordBreak: "break-all",
                }}
              >
                {m.email}
              </div>
            </div>
          ))}
        </div>
      )}

      {(creating || editing) && (
        <Modal
          title={editing ? "Editar funcionário" : "Cadastrar funcionário"}
          subtitle={
            editing
              ? "Ajuste os dados e o acesso dessa pessoa do time."
              : "Adicione um operador ao fluxo. Senha mínima de 6 caracteres."
          }
          onClose={closeModal}
        >
          <div className="bc-grid-2">
            <div className="bc-field">
              <label className="bc-label">Nome</label>
              <input
                className="bc-input"
                value={form.name}
                autoFocus
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Marina Tráfego"
              />
            </div>
            <div className="bc-field">
              <label className="bc-label">Função</label>
              <input
                className="bc-input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="Ex: Gestora de Tráfego"
              />
            </div>
          </div>

          <div className="bc-field">
            <label className="bc-label">E-mail de acesso</label>
            <input
              className="bc-input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="nome@agenciabrandcast.com.br"
            />
          </div>

          <div className="bc-field">
            <label className="bc-label">
              {editing ? "Nova senha (opcional)" : "Senha de acesso"}
            </label>
            <input
              className="bc-input"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={editing ? "Deixe em branco para manter" : "Mínimo 6 caracteres"}
            />
          </div>

          <div className="bc-field">
            <label className="bc-label">Cor do avatar</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {ACCENT_OPTIONS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm({ ...form, accent: color })}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: `linear-gradient(135deg, ${color}, ${color}99)`,
                    border:
                      form.accent === color
                        ? "2px solid #fff"
                        : "1px solid var(--line-strong)",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="bc-field">
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 13,
                color: "var(--text-soft)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={form.is_admin}
                onChange={(e) => setForm({ ...form, is_admin: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: "var(--purple)" }}
              />
              Administrador — pode cadastrar e gerenciar outros funcionários
            </label>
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

          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="bc-btn bc-btn--primary"
              style={{ flex: 1 }}
              onClick={save}
              disabled={saving}
            >
              {saving
                ? "Salvando..."
                : editing
                  ? "Salvar funcionário"
                  : "Cadastrar funcionário"}
            </button>
            {editing && editing.id !== me?.id && (
              <button className="bc-btn bc-btn--ghost" onClick={remove} disabled={saving}>
                Excluir
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

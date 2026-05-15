import { useState } from "react";
import { AREAS, PRIORITIES, STATUSES } from "../lib/constants";
import type { Client, Task, TaskArea, TaskPriority, TaskStatus, User } from "../lib/types";
import { Modal } from "./ui";

export interface TaskPayload {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  area: TaskArea;
  due_date: string | null;
  client_id: number | null;
  assignee_id: number | null;
}

export default function TaskModal({
  task,
  clients,
  users,
  onSave,
  onClose,
  onDelete,
}: {
  task: Task | null;
  clients: Client[];
  users: User[];
  onSave: (payload: TaskPayload) => void;
  onClose: () => void;
  onDelete?: () => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "a_fazer");
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "media");
  const [area, setArea] = useState<TaskArea>(task?.area ?? "estrategia");
  const [clientId, setClientId] = useState(task?.client_id ?? "");
  const [assigneeId, setAssigneeId] = useState(task?.assignee_id ?? "");
  const [due, setDue] = useState(task?.due_date ? task.due_date.slice(0, 10) : "");

  function submit() {
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      area,
      due_date: due ? new Date(due).toISOString() : null,
      client_id: clientId === "" ? null : Number(clientId),
      assignee_id: assigneeId === "" ? null : Number(assigneeId),
    });
  }

  return (
    <Modal
      title={task ? "Editar tarefa" : "Nova tarefa"}
      subtitle={task ? "Ajuste e mantenha o ritmo de entrega." : "Defina a demanda. Agora é execução."}
      onClose={onClose}
    >
      <div className="bc-field">
        <label className="bc-label">Nome da tarefa</label>
        <input
          className="bc-input"
          value={title}
          autoFocus
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Estruturar campanha de captação"
        />
      </div>

      <div className="bc-field">
        <label className="bc-label">Descrição</label>
        <textarea
          className="bc-textarea"
          style={{ minHeight: 84 }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Contexto suficiente para o time executar."
        />
      </div>

      <div className="bc-grid-2">
        <div className="bc-field">
          <label className="bc-label">Status</label>
          <select
            className="bc-select"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="bc-field">
          <label className="bc-label">Prioridade</label>
          <select
            className="bc-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="bc-field">
          <label className="bc-label">Tipo de tarefa</label>
          <select
            className="bc-select"
            value={area}
            onChange={(e) => setArea(e.target.value as TaskArea)}
          >
            {AREAS.map((a) => (
              <option key={a.key} value={a.key}>
                {a.label}
              </option>
            ))}
          </select>
        </div>
        <div className="bc-field">
          <label className="bc-label">Prazo</label>
          <input
            className="bc-input"
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </div>
        <div className="bc-field">
          <label className="bc-label">Cliente</label>
          <select
            className="bc-select"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            <option value="">Sem cliente</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="bc-field">
          <label className="bc-label">Responsável</label>
          <select
            className="bc-select"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
          >
            <option value="">Sem responsável</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <button className="bc-btn bc-btn--primary" style={{ flex: 1 }} onClick={submit}>
          {task ? "Salvar tarefa" : "Criar tarefa"}
        </button>
        {task && onDelete && (
          <button className="bc-btn bc-btn--ghost" onClick={onDelete}>
            Excluir
          </button>
        )}
      </div>
    </Modal>
  );
}

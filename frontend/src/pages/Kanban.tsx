import { useEffect, useState } from "react";
import { api } from "../api/client";
import TaskCard from "../components/TaskCard";
import TaskModal, { type TaskPayload } from "../components/TaskModal";
import { useToast } from "../components/Toast";
import { Empty, Loading, PageHead } from "../components/ui";
import { STATUSES } from "../lib/constants";
import type { Client, Task, TaskStatus, User } from "../lib/types";

export default function Kanban() {
  const toast = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [dragId, setDragId] = useState<number | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get<Task[]>("/tasks"),
      api.get<Client[]>("/clients"),
      api.get<User[]>("/users"),
    ])
      .then(([t, c, u]) => {
        setTasks(t);
        setClients(c);
        setUsers(u);
      })
      .catch((e) => toast(e.message, "danger"))
      .finally(() => setLoading(false));
  }, [toast]);

  async function moveTask(taskId: number, status: TaskStatus) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === status) return;
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    try {
      const updated = await api.patch<Task>(`/tasks/${taskId}`, { status });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      if (status === "concluido") toast("Demanda concluída com sucesso.");
      else if (status === "em_revisao") toast("Tarefa pronta para revisão.");
      else toast("Tarefa movida. O fluxo segue.");
    } catch (e) {
      toast((e as Error).message, "danger");
    }
  }

  async function saveTask(payload: TaskPayload) {
    try {
      if (editing) {
        const updated = await api.patch<Task>(`/tasks/${editing.id}`, payload);
        setTasks((prev) => prev.map((t) => (t.id === editing.id ? updated : t)));
        toast("Tarefa atualizada. Segue o ritmo.");
        setEditing(null);
      } else {
        const created = await api.post<Task>("/tasks", payload);
        setTasks((prev) => [...prev, created]);
        toast("Tarefa criada. Agora é execução.");
        setCreating(false);
      }
    } catch (e) {
      toast((e as Error).message, "danger");
    }
  }

  async function removeTask() {
    if (!editing) return;
    try {
      await api.del(`/tasks/${editing.id}`);
      setTasks((prev) => prev.filter((t) => t.id !== editing.id));
      toast("Tarefa removida do fluxo.");
      setEditing(null);
    } catch (e) {
      toast((e as Error).message, "danger");
    }
  }

  if (loading) return <Loading label="Carregando o Kanban..." />;

  return (
    <>
      <PageHead
        eyebrow="Fluxo de execução"
        title="Kanban operacional"
        subtitle="Arraste as tarefas pelo fluxo. Da demanda pendente à entrega finalizada com intensidade."
        action={
          <button className="bc-btn bc-btn--primary" onClick={() => setCreating(true)}>
            + Nova tarefa
          </button>
        }
      />

      <div className="bc-board bc-fade-in">
        {STATUSES.map((col) => {
          const colTasks = tasks
            .filter((t) => t.status === col.key)
            .sort((a, b) => a.order - b.order);
          return (
            <div
              key={col.key}
              className={`bc-column ${overColumn === col.key ? "drag-over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setOverColumn(col.key);
              }}
              onDragLeave={() => setOverColumn((c) => (c === col.key ? null : c))}
              onDrop={() => {
                if (dragId !== null) moveTask(dragId, col.key);
                setOverColumn(null);
                setDragId(null);
              }}
            >
              <div className="bc-column__head">
                <span className="bc-column__dot" style={{ background: col.dot }} />
                <span className="bc-column__name">{col.label}</span>
                <span className="bc-column__count">{colTasks.length}</span>
              </div>

              <div className="bc-column__list">
                {colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    dragging={dragId === task.id}
                    onClick={() => setEditing(task)}
                    onDragStart={() => setDragId(task.id)}
                    onDragEnd={() => setDragId(null)}
                  />
                ))}
                {colTasks.length === 0 && (
                  <div
                    style={{
                      fontSize: 11.5,
                      color: "var(--text-mute)",
                      textAlign: "center",
                      padding: "18px 8px",
                    }}
                  >
                    Sem tarefas aqui.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {tasks.length === 0 && (
        <Empty icon="▦" title="Nenhuma tarefa no fluxo" hint="Crie a primeira e comece a execução." />
      )}

      {(creating || editing) && (
        <TaskModal
          task={editing}
          clients={clients}
          users={users}
          onSave={saveTask}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onDelete={editing ? removeTask : undefined}
        />
      )}
    </>
  );
}

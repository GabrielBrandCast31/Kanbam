import { STATUS_MICRO } from "../lib/constants";
import type { Task } from "../lib/types";
import { AreaBadge, Avatar, PriorityTag } from "./ui";

function formatDue(due: string): { text: string; late: boolean } {
  const date = new Date(due);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  const label = date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  if (diff < 0) return { text: `Atrasada · ${label}`, late: true };
  if (diff === 0) return { text: "Vence hoje", late: true };
  if (diff === 1) return { text: "Vence amanhã", late: false };
  return { text: label, late: false };
}

export default function TaskCard({
  task,
  onClick,
  onDragStart,
  onDragEnd,
  dragging,
}: {
  task: Task;
  onClick: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  dragging: boolean;
}) {
  const due = task.due_date ? formatDue(task.due_date) : null;
  const isLate = task.status !== "concluido" && due?.late;

  return (
    <div
      className={`bc-task bc-task--${task.priority} ${dragging ? "dragging" : ""}`}
      draggable
      onClick={onClick}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="bc-task__top">
        <span className="bc-task__title">{task.title}</span>
        <PriorityTag priority={task.priority} />
      </div>

      {task.client && <div className="bc-task__client">{task.client.name}</div>}

      <div className="bc-task__micro">{STATUS_MICRO[task.status]}</div>

      <div className="bc-task__foot">
        <AreaBadge area={task.area} />
        {task.assignee && (
          <Avatar name={task.assignee.name} accent={task.assignee.accent} size="xs" />
        )}
        {due && (
          <span className={`bc-task__due ${isLate ? "late" : ""}`}>{due.text}</span>
        )}
      </div>
    </div>
  );
}

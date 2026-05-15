import type { TaskArea, TaskPriority, TaskStatus } from "./types";

/* Colunas do Kanban — títulos curtos e objetivos */
export const STATUSES: { key: TaskStatus; label: string; dot: string }[] = [
  { key: "a_fazer", label: "A fazer", dot: "#64748b" },
  { key: "em_andamento", label: "Em andamento", dot: "#8b5cf6" },
  { key: "em_revisao", label: "Em revisão", dot: "#fb923c" },
  { key: "aguardando_cliente", label: "Aguardando cliente", dot: "#38bdf8" },
  { key: "concluido", label: "Concluído", dot: "#34d399" },
];

/* Microtextos com a linguagem da Brandcast */
export const STATUS_MICRO: Record<TaskStatus, string> = {
  a_fazer: "Execução pendente",
  em_andamento: "Em ritmo de entrega",
  em_revisao: "Pronto para revisão",
  aguardando_cliente: "Aguardando validação",
  concluido: "Finalizado com intensidade",
};

export const PRIORITIES: { key: TaskPriority; label: string }[] = [
  { key: "baixa", label: "Baixa" },
  { key: "media", label: "Média" },
  { key: "alta", label: "Alta" },
  { key: "urgente", label: "Urgente" },
];

export const AREAS: { key: TaskArea; label: string }[] = [
  { key: "trafego_pago", label: "Tráfego Pago" },
  { key: "criativo", label: "Criativo" },
  { key: "copy", label: "Copy" },
  { key: "social_media", label: "Social Media" },
  { key: "atendimento", label: "Atendimento" },
  { key: "desenvolvimento", label: "Desenvolvimento" },
  { key: "estrategia", label: "Estratégia" },
];

export const areaLabel = (a: string) =>
  AREAS.find((x) => x.key === a)?.label ?? a;
export const statusLabel = (s: string) =>
  STATUSES.find((x) => x.key === s)?.label ?? s;
export const priorityLabel = (p: string) =>
  PRIORITIES.find((x) => x.key === p)?.label ?? p;

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

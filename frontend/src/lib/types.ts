export type TaskStatus =
  | "a_fazer"
  | "em_andamento"
  | "em_revisao"
  | "aguardando_cliente"
  | "concluido";

export type TaskPriority = "baixa" | "media" | "alta" | "urgente";

export type TaskArea =
  | "trafego_pago"
  | "criativo"
  | "copy"
  | "social_media"
  | "atendimento"
  | "desenvolvimento"
  | "estrategia";

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  accent: string;
  is_admin: boolean;
}

export interface Client {
  id: number;
  name: string;
  segment: string;
  status: string;
  notes: string;
  created_at: string;
  open_tasks: number;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  area: TaskArea;
  due_date: string | null;
  order: number;
  client_id: number | null;
  assignee_id: number | null;
  briefing_id: number | null;
  created_at: string;
  updated_at: string;
  client: Client | null;
  assignee: User | null;
}

export interface Briefing {
  id: number;
  title: string;
  content: string;
  status: string;
  client_id: number | null;
  created_at: string;
  client: Client | null;
  task_count: number;
}

export interface GeneratedTask {
  area: TaskArea;
  title: string;
  description: string;
  priority: TaskPriority;
}

export interface GenerationResult {
  briefing_id: number;
  tasks: GeneratedTask[];
  source: "ia" | "fallback";
}

export interface Report {
  total_tasks: number;
  open_tasks: number;
  done_tasks: number;
  overdue_tasks: number;
  urgent_tasks: number;
  waiting_client: number;
  by_status: { key: string; label: string; count: number }[];
  by_area: { area: string; count: number }[];
  by_client: { client: string; count: number }[];
  team: { name: string; accent: string; open_tasks: number; done_tasks: number }[];
}

"""Schemas Pydantic — contrato da API."""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

TaskStatus = Literal["a_fazer", "em_andamento", "em_revisao", "aguardando_cliente", "concluido"]
TaskPriority = Literal["baixa", "media", "alta", "urgente"]
TaskArea = Literal[
    "trafego_pago", "criativo", "copy", "social_media", "atendimento", "desenvolvimento", "estrategia"
]



class LoginInput(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: str
    accent: str
    is_admin: bool = False


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)
    role: str = "Time Brandcast"
    accent: str = "#8B5CF6"
    is_admin: bool = False


class UserUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    password: str | None = Field(default=None, min_length=6)
    role: str | None = None
    accent: str | None = None
    is_admin: bool | None = None


class LoginResponse(BaseModel):
    token: Token
    user: UserOut


# ----- Clients -----
class ClientBase(BaseModel):
    name: str
    segment: str = ""
    status: str = "ativo"
    notes: str = ""


class ClientCreate(ClientBase):
    pass


class ClientOut(ClientBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    open_tasks: int = 0


# ----- Tasks -----
class TaskBase(BaseModel):
    title: str
    description: str = ""
    status: TaskStatus = "a_fazer"
    priority: TaskPriority = "media"
    area: TaskArea = "estrategia"
    due_date: datetime | None = None
    client_id: int | None = None
    assignee_id: int | None = None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    area: TaskArea | None = None
    due_date: datetime | None = None
    client_id: int | None = None
    assignee_id: int | None = None
    order: int | None = None


class TaskOut(TaskBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order: int
    briefing_id: int | None = None
    created_at: datetime
    updated_at: datetime
    client: ClientOut | None = None
    assignee: UserOut | None = None


# ----- Briefings -----
class BriefingBase(BaseModel):
    title: str
    content: str
    client_id: int | None = None


class BriefingCreate(BriefingBase):
    pass


class BriefingOut(BriefingBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: str
    created_at: datetime
    client: ClientOut | None = None
    task_count: int = 0


# ----- Geração de tarefas com IA -----
class GeneratedTask(BaseModel):
    area: TaskArea
    title: str
    description: str
    priority: TaskPriority


class GenerationResult(BaseModel):
    briefing_id: int
    tasks: list[GeneratedTask]
    source: Literal["ia", "fallback"] = "ia"


class ConfirmGenerationInput(BaseModel):
    tasks: list[GeneratedTask] = Field(default_factory=list)


# ----- Relatórios -----
class StatusCount(BaseModel):
    key: str
    label: str
    count: int


class AreaLoad(BaseModel):
    area: str
    count: int


class ClientLoad(BaseModel):
    client: str
    count: int


class TeamLoad(BaseModel):
    name: str
    accent: str
    open_tasks: int
    done_tasks: int


class ReportOut(BaseModel):
    total_tasks: int
    open_tasks: int
    done_tasks: int
    overdue_tasks: int
    urgent_tasks: int
    waiting_client: int
    by_status: list[StatusCount]
    by_area: list[AreaLoad]
    by_client: list[ClientLoad]
    team: list[TeamLoad]

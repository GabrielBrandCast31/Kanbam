"""Modelos ORM do Brandcast Flow."""
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def _now() -> datetime:
    return datetime.now(timezone.utc)


# Valores aceitos (validados nos schemas Pydantic).
TASK_STATUSES = ["a_fazer", "em_andamento", "em_revisao", "aguardando_cliente", "concluido"]
TASK_PRIORITIES = ["baixa", "media", "alta", "urgente"]
TASK_AREAS = [
    "trafego_pago",
    "criativo",
    "copy",
    "social_media",
    "atendimento",
    "desenvolvimento",
    "estrategia",
]


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(180), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(60), default="Time Brandcast")
    accent: Mapped[str] = mapped_column(String(20), default="#8B5CF6")
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    tasks: Mapped[list["Task"]] = relationship(back_populates="assignee")


class Client(Base):
    __tablename__ = "clients"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160))
    segment: Mapped[str] = mapped_column(String(120), default="")
    status: Mapped[str] = mapped_column(String(40), default="ativo")
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    tasks: Mapped[list["Task"]] = relationship(back_populates="client")
    briefings: Mapped[list["Briefing"]] = relationship(back_populates="client")


class Briefing(Base):
    __tablename__ = "briefings"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    content: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(40), default="registrado")
    client_id: Mapped[int | None] = mapped_column(ForeignKey("clients.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    client: Mapped["Client | None"] = relationship(back_populates="briefings")
    tasks: Mapped[list["Task"]] = relationship(back_populates="briefing")


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(220))
    description: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(40), default="a_fazer", index=True)
    priority: Mapped[str] = mapped_column(String(20), default="media")
    area: Mapped[str] = mapped_column(String(40), default="estrategia")
    due_date: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    order: Mapped[int] = mapped_column(Integer, default=0)

    client_id: Mapped[int | None] = mapped_column(ForeignKey("clients.id"), nullable=True)
    assignee_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    briefing_id: Mapped[int | None] = mapped_column(ForeignKey("briefings.id"), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=_now, onupdate=_now)

    client: Mapped["Client | None"] = relationship(back_populates="tasks")
    assignee: Mapped["User | None"] = relationship(back_populates="tasks")
    briefing: Mapped["Briefing | None"] = relationship(back_populates="tasks")

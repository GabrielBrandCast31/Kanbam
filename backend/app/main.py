"""Brandcast Flow — API.

Gestão interna de tarefas, clientes e execução.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from .config import settings
from .database import Base, engine
from .routers import auth, briefings, clients, reports, tasks, users
from .seed import seed


def _light_migrate() -> None:
    """Migração leve: adiciona colunas novas se o banco já existia antes."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return
    user_cols = {c["name"] for c in inspector.get_columns("users")}
    if "is_admin" not in user_cols:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT 0"))
            conn.execute(
                text(
                    "UPDATE users SET is_admin = 1 "
                    "WHERE email = 'pedro@agenciabrandcast.com.br'"
                )
            )


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    _light_migrate()
    seed()
    yield


app = FastAPI(
    title="Brandcast Flow",
    description="Gestão interna de tarefas, clientes e execução.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(clients.router)
app.include_router(tasks.router)
app.include_router(briefings.router)
app.include_router(reports.router)


@app.get("/api/health", tags=["health"])
def health():
    return {
        "status": "em ritmo de entrega",
        "produto": "Brandcast Flow",
        "ia_configurada": bool(settings.anthropic_api_key),
    }

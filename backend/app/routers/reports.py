"""Relatórios — visão de performance operacional."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import Client, Task, User
from ..schemas import (
    AreaLoad,
    ClientLoad,
    ReportOut,
    StatusCount,
    TeamLoad,
)

router = APIRouter(prefix="/api/reports", tags=["reports"])

STATUS_LABELS = {
    "a_fazer": "A fazer",
    "em_andamento": "Em andamento",
    "em_revisao": "Em revisão",
    "aguardando_cliente": "Aguardando cliente",
    "concluido": "Concluído",
}


@router.get("", response_model=ReportOut)
def report(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    tasks = db.query(Task).all()
    now = datetime.now(timezone.utc)

    def _is_overdue(t: Task) -> bool:
        if t.due_date is None or t.status == "concluido":
            return False
        due = t.due_date
        if due.tzinfo is None:
            due = due.replace(tzinfo=timezone.utc)
        return due < now

    done = [t for t in tasks if t.status == "concluido"]
    open_tasks = [t for t in tasks if t.status != "concluido"]

    by_status = [
        StatusCount(
            key=key,
            label=label,
            count=sum(1 for t in tasks if t.status == key),
        )
        for key, label in STATUS_LABELS.items()
    ]

    area_counts: dict[str, int] = {}
    for t in open_tasks:
        area_counts[t.area] = area_counts.get(t.area, 0) + 1
    by_area = sorted(
        (AreaLoad(area=a, count=c) for a, c in area_counts.items()),
        key=lambda x: x.count,
        reverse=True,
    )

    client_counts: dict[str, int] = {}
    clients = {c.id: c.name for c in db.query(Client).all()}
    for t in open_tasks:
        name = clients.get(t.client_id, "Sem cliente")
        client_counts[name] = client_counts.get(name, 0) + 1
    by_client = sorted(
        (ClientLoad(client=name, count=c) for name, c in client_counts.items()),
        key=lambda x: x.count,
        reverse=True,
    )[:6]

    team: list[TeamLoad] = []
    for user in db.query(User).all():
        user_tasks = [t for t in tasks if t.assignee_id == user.id]
        team.append(
            TeamLoad(
                name=user.name,
                accent=user.accent,
                open_tasks=sum(1 for t in user_tasks if t.status != "concluido"),
                done_tasks=sum(1 for t in user_tasks if t.status == "concluido"),
            )
        )
    team.sort(key=lambda x: x.open_tasks, reverse=True)

    return ReportOut(
        total_tasks=len(tasks),
        open_tasks=len(open_tasks),
        done_tasks=len(done),
        overdue_tasks=sum(1 for t in tasks if _is_overdue(t)),
        urgent_tasks=sum(1 for t in open_tasks if t.priority == "urgente"),
        waiting_client=sum(1 for t in tasks if t.status == "aguardando_cliente"),
        by_status=by_status,
        by_area=by_area,
        by_client=by_client,
        team=team,
    )

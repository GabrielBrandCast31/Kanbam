"""Briefing Estratégico — da informação à execução."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from .. import ai
from ..database import get_db
from ..deps import get_current_user
from ..models import Briefing, Task, User
from ..schemas import (
    BriefingCreate,
    BriefingOut,
    ConfirmGenerationInput,
    GenerationResult,
    TaskOut,
)

router = APIRouter(prefix="/api/briefings", tags=["briefings"])


def _to_out(briefing: Briefing, db: Session) -> BriefingOut:
    out = BriefingOut.model_validate(briefing)
    out.task_count = db.query(Task).filter(Task.briefing_id == briefing.id).count()
    return out


@router.get("", response_model=list[BriefingOut])
def list_briefings(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    briefings = (
        db.query(Briefing)
        .options(joinedload(Briefing.client))
        .order_by(Briefing.created_at.desc())
        .all()
    )
    return [_to_out(b, db) for b in briefings]


@router.get("/{briefing_id}", response_model=BriefingOut)
def get_briefing(
    briefing_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    briefing = db.get(Briefing, briefing_id)
    if briefing is None:
        raise HTTPException(status_code=404, detail="Briefing não encontrado no fluxo.")
    return _to_out(briefing, db)


@router.post("", response_model=BriefingOut, status_code=201)
def create_briefing(
    payload: BriefingCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    briefing = Briefing(**payload.model_dump())
    db.add(briefing)
    db.commit()
    db.refresh(briefing)
    return _to_out(briefing, db)


@router.delete("/{briefing_id}", status_code=204)
def delete_briefing(
    briefing_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    briefing = db.get(Briefing, briefing_id)
    if briefing is None:
        raise HTTPException(status_code=404, detail="Briefing não encontrado no fluxo.")
    db.delete(briefing)
    db.commit()


@router.post("/{briefing_id}/generate", response_model=GenerationResult)
def generate(
    briefing_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    """Transforma o briefing em um plano de execução (pré-visualização)."""
    briefing = db.get(Briefing, briefing_id)
    if briefing is None:
        raise HTTPException(status_code=404, detail="Briefing não encontrado no fluxo.")
    try:
        tasks, source = ai.generate_tasks(briefing)
    except ai.AIUnavailable as exc:
        raise HTTPException(
            status_code=503,
            detail=f"A IA está fora do ar agora. Tente de novo em instantes. ({exc})",
        ) from exc
    return GenerationResult(briefing_id=briefing.id, tasks=tasks, source=source)


@router.post("/{briefing_id}/tasks", response_model=list[TaskOut], status_code=201)
def confirm_generation(
    briefing_id: int,
    payload: ConfirmGenerationInput,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Confirma o plano gerado e cria as tarefas no Kanban."""
    briefing = db.get(Briefing, briefing_id)
    if briefing is None:
        raise HTTPException(status_code=404, detail="Briefing não encontrado no fluxo.")
    if not payload.tasks:
        raise HTTPException(status_code=400, detail="Nenhuma tarefa para transformar em execução.")

    base_order = db.query(Task).filter(Task.status == "a_fazer").count()
    created: list[Task] = []
    for index, gen in enumerate(payload.tasks):
        task = Task(
            title=gen.title,
            description=gen.description,
            area=gen.area,
            priority=gen.priority,
            status="a_fazer",
            order=base_order + index,
            client_id=briefing.client_id,
            briefing_id=briefing.id,
        )
        db.add(task)
        created.append(task)

    briefing.status = "convertido"
    db.commit()
    ids = [t.id for t in created]
    return (
        db.query(Task)
        .options(joinedload(Task.client), joinedload(Task.assignee))
        .filter(Task.id.in_(ids))
        .all()
    )

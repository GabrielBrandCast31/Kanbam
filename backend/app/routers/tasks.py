"""Tarefas — o coração da execução."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..deps import get_current_user
from ..models import Task, User
from ..schemas import TaskCreate, TaskOut, TaskUpdate

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


def _query(db: Session):
    return db.query(Task).options(joinedload(Task.client), joinedload(Task.assignee))


@router.get("", response_model=list[TaskOut])
def list_tasks(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
    client_id: int | None = None,
    status: str | None = None,
):
    query = _query(db)
    if client_id is not None:
        query = query.filter(Task.client_id == client_id)
    if status is not None:
        query = query.filter(Task.status == status)
    return query.order_by(Task.status, Task.order, Task.id).all()


@router.post("", response_model=TaskOut, status_code=201)
def create_task(
    payload: TaskCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    last = (
        db.query(Task)
        .filter(Task.status == payload.status)
        .order_by(Task.order.desc())
        .first()
    )
    task = Task(**payload.model_dump(), order=(last.order + 1) if last else 0)
    db.add(task)
    db.commit()
    return _query(db).filter(Task.id == task.id).first()


@router.patch("/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Tarefa não encontrada no fluxo.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, key, value)
    db.commit()
    return _query(db).filter(Task.id == task.id).first()


@router.delete("/{task_id}", status_code=204)
def delete_task(
    task_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Tarefa não encontrada no fluxo.")
    db.delete(task)
    db.commit()

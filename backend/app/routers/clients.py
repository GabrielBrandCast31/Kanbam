"""Clientes no fluxo da Brandcast."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import Client, Task, User
from ..schemas import ClientCreate, ClientOut

router = APIRouter(prefix="/api/clients", tags=["clients"])


def _to_out(client: Client, db: Session) -> ClientOut:
    open_tasks = (
        db.query(Task)
        .filter(Task.client_id == client.id, Task.status != "concluido")
        .count()
    )
    out = ClientOut.model_validate(client)
    out.open_tasks = open_tasks
    return out


@router.get("", response_model=list[ClientOut])
def list_clients(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    clients = db.query(Client).order_by(Client.name).all()
    return [_to_out(c, db) for c in clients]


@router.post("", response_model=ClientOut, status_code=201)
def create_client(
    payload: ClientCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    client = Client(**payload.model_dump())
    db.add(client)
    db.commit()
    db.refresh(client)
    return _to_out(client, db)


@router.put("/{client_id}", response_model=ClientOut)
def update_client(
    client_id: int,
    payload: ClientCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Cliente não encontrado no fluxo.")
    for key, value in payload.model_dump().items():
        setattr(client, key, value)
    db.commit()
    db.refresh(client)
    return _to_out(client, db)


@router.delete("/{client_id}", status_code=204)
def delete_client(
    client_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Cliente não encontrado no fluxo.")
    db.delete(client)
    db.commit()

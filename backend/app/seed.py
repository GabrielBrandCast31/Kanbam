"""Dados iniciais para o Brandcast Flow começar com vida."""
from datetime import datetime, timedelta, timezone

from .database import SessionLocal
from .models import Briefing, Client, Task, User
from .security import hash_password


def seed() -> None:
    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            return

        now = datetime.now(timezone.utc)

        users = [
            User(
                name="Pedro Brandcast",
                email="pedro@agenciabrandcast.com.br",
                password_hash=hash_password("brandcast123"),
                role="Head de Operações",
                accent="#8B5CF6",
                is_admin=True,
            ),
            User(
                name="Marina Tráfego",
                email="marina@agenciabrandcast.com.br",
                password_hash=hash_password("brandcast123"),
                role="Gestora de Tráfego",
                accent="#38BDF8",
            ),
            User(
                name="Rafa Criativo",
                email="rafa@agenciabrandcast.com.br",
                password_hash=hash_password("brandcast123"),
                role="Diretor de Criação",
                accent="#F472B6",
            ),
            User(
                name="Bia Social",
                email="bia@agenciabrandcast.com.br",
                password_hash=hash_password("brandcast123"),
                role="Social Media",
                accent="#34D399",
            ),
        ]
        db.add_all(users)
        db.flush()

        clients = [
            Client(name="Studio Nova", segment="Beleza & Estética", status="ativo",
                   notes="Foco em escala de captação via tráfego pago."),
            Client(name="Forte Suplementos", segment="Saúde & Fitness", status="ativo",
                   notes="Lançamento de linha nova no próximo mês."),
            Client(name="Casa Aurora", segment="Arquitetura", status="ativo",
                   notes="Reposicionamento de marca premium."),
            Client(name="TechPrimeX", segment="SaaS B2B", status="onboarding",
                   notes="Cliente novo — em estruturação de funil."),
        ]
        db.add_all(clients)
        db.flush()

        briefing = Briefing(
            title="Escala de captação — Studio Nova",
            client_id=clients[0].id,
            status="registrado",
            content=(
                "O Studio Nova quer dobrar o número de agendamentos nos próximos 60 dias. "
                "Hoje captam clientes por indicação e Instagram orgânico. Querem entrar forte "
                "em tráfego pago, melhorar a presença visual da marca e ter um funil claro de "
                "atendimento. O público é mulheres de 25 a 45 anos na região metropolitana. "
                "Orçamento inicial de mídia: R$ 6.000/mês. Diferencial: atendimento humanizado "
                "e resultados rápidos."
            ),
        )
        db.add(briefing)
        db.flush()

        tasks = [
            Task(title="Estruturar campanha de captação no Meta Ads",
                 description="Definir públicos, criativos e orçamento para o Studio Nova.",
                 status="em_andamento", priority="alta", area="trafego_pago",
                 client_id=clients[0].id, assignee_id=users[1].id,
                 due_date=now + timedelta(days=2)),
            Task(title="Produzir 5 criativos para campanha de agendamento",
                 description="Peças no padrão premium da marca, foco em conversão.",
                 status="a_fazer", priority="alta", area="criativo",
                 client_id=clients[0].id, assignee_id=users[2].id,
                 due_date=now + timedelta(days=4)),
            Task(title="Escrever copy dos anúncios de captação",
                 description="Mensagens objetivas com foco em agendamento rápido.",
                 status="a_fazer", priority="media", area="copy",
                 client_id=clients[0].id, assignee_id=users[2].id),
            Task(title="Revisar landing page de agendamento",
                 description="Garantir que o funil esteja redondo antes de subir a mídia.",
                 status="em_revisao", priority="urgente", area="desenvolvimento",
                 client_id=clients[0].id, assignee_id=users[0].id,
                 due_date=now - timedelta(days=1)),
            Task(title="Aprovar identidade visual com a Forte Suplementos",
                 description="Enviar proposta e coletar feedback do cliente.",
                 status="aguardando_cliente", priority="media", area="atendimento",
                 client_id=clients[1].id, assignee_id=users[0].id),
            Task(title="Planejar calendário de conteúdo da Casa Aurora",
                 description="Grade de 30 dias alinhada ao reposicionamento premium.",
                 status="em_andamento", priority="media", area="social_media",
                 client_id=clients[2].id, assignee_id=users[3].id,
                 due_date=now + timedelta(days=5)),
            Task(title="Mapear posicionamento da TechPrimeX",
                 description="Definir narrativa estratégica para o onboarding.",
                 status="a_fazer", priority="alta", area="estrategia",
                 client_id=clients[3].id, assignee_id=users[0].id),
            Task(title="Entregar relatório de performance da semana",
                 description="Consolidar métricas de mídia paga dos clientes ativos.",
                 status="concluido", priority="media", area="trafego_pago",
                 client_id=clients[1].id, assignee_id=users[1].id),
            Task(title="Finalizar peças de lançamento — Forte Suplementos",
                 description="Criativos da nova linha de produtos.",
                 status="concluido", priority="alta", area="criativo",
                 client_id=clients[1].id, assignee_id=users[2].id),
        ]
        for index, task in enumerate(tasks):
            task.order = index
        db.add_all(tasks)
        db.commit()
    finally:
        db.close()

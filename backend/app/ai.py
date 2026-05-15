"""Integração com a API da Claude (Anthropic) para transformar briefings em execução."""
from __future__ import annotations

import json

from anthropic import Anthropic, APIError

from .config import settings
from .models import Briefing
from .schemas import GeneratedTask

MODEL = "claude-opus-4-7"

# Prompt de sistema estável — fica no prefixo da requisição e é cacheado.
SYSTEM_PROMPT = """Você é o estrategista de operações da Agência Brandcast, uma agência de \
alta performance que vive de intensidade, estratégia, execução e resultado.

Sua função: transformar o briefing de um cliente em um plano de execução prático — um \
conjunto de tarefas claras, objetivas e acionáveis para o time interno.

Áreas válidas (use exatamente estes valores no campo "area"):
- trafego_pago  → mídia paga, campanhas, gestão de anúncios
- criativo      → peças visuais, design, direção de arte
- copy          → textos, roteiros, mensagens
- social_media  → conteúdo e gestão de redes sociais
- atendimento   → relação e alinhamento com o cliente
- desenvolvimento → site, landing pages, tecnologia
- estrategia    → planejamento, posicionamento, análise

Prioridades válidas (campo "priority"): baixa, media, alta, urgente.

Regras:
- Gere entre 5 e 12 tarefas, distribuídas pelas áreas que o briefing realmente exige.
- Cada título deve ser curto e direto (máx. ~70 caracteres), começando com um verbo de ação.
- A descrição deve dar contexto suficiente para o responsável executar sem reabrir o briefing.
- Linguagem objetiva, forte e estratégica — nada de enrolação.
- Não invente informações que não estão no briefing; trabalhe com o que foi dado.

FORMATO DA RESPOSTA — responda APENAS com um objeto JSON válido, sem texto antes \
ou depois, sem blocos de código markdown. Estrutura exata:
{"tasks": [{"area": "<area>", "title": "<titulo>", "description": "<descricao>", \
"priority": "<prioridade>"}]}"""


class AIUnavailable(Exception):
    """A IA não pôde ser usada (sem chave ou erro de API)."""


def _extract_json(text: str) -> str:
    """Isola o objeto JSON da resposta, removendo cercas de código se houver."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("```")[1] if "```" in cleaned[3:] else cleaned[3:]
        if cleaned.startswith("json"):
            cleaned = cleaned[4:]
    start, end = cleaned.find("{"), cleaned.rfind("}")
    if start != -1 and end != -1:
        return cleaned[start : end + 1]
    return cleaned.strip()


def _fallback_tasks(briefing: Briefing) -> list[GeneratedTask]:
    """Plano base usado quando a API da Claude não está configurada/disponível."""
    alvo = briefing.client.name if briefing.client else "o cliente"
    return [
        GeneratedTask(
            area="estrategia",
            title=f"Mapear objetivos e posicionamento de {alvo}",
            description="Revisar o briefing e definir foco estratégico, metas e diferencial competitivo.",
            priority="alta",
        ),
        GeneratedTask(
            area="trafego_pago",
            title="Estruturar campanha inicial de mídia paga",
            description="Definir públicos, canais e orçamento para acelerar resultados.",
            priority="alta",
        ),
        GeneratedTask(
            area="criativo",
            title="Produzir primeira leva de criativos",
            description="Desenvolver peças visuais alinhadas ao posicionamento do cliente.",
            priority="media",
        ),
        GeneratedTask(
            area="copy",
            title="Escrever copy de anúncios e conteúdo",
            description="Criar mensagens objetivas para campanhas e redes sociais.",
            priority="media",
        ),
        GeneratedTask(
            area="social_media",
            title="Planejar calendário de conteúdo",
            description="Montar grade de publicações para os próximos 30 dias.",
            priority="media",
        ),
        GeneratedTask(
            area="atendimento",
            title="Alinhar expectativas e prazos com o cliente",
            description="Validar o plano de execução e definir pontos de acompanhamento.",
            priority="baixa",
        ),
    ]


def generate_tasks(briefing: Briefing) -> tuple[list[GeneratedTask], str]:
    """Gera tarefas a partir do briefing. Retorna (tarefas, origem)."""
    if not settings.anthropic_api_key:
        return _fallback_tasks(briefing), "fallback"

    client = Anthropic(api_key=settings.anthropic_api_key)
    contexto = briefing.client.name if briefing.client else "não informado"
    user_prompt = (
        f"Cliente: {contexto}\n"
        f"Título do briefing: {briefing.title}\n\n"
        f"Briefing:\n{briefing.content}\n\n"
        "Transforme este briefing em um plano de execução para o time da Brandcast."
    )

    try:
        response = client.messages.create(
            model=MODEL,
            max_tokens=16000,
            system=[
                {
                    "type": "text",
                    "text": SYSTEM_PROMPT,
                    "cache_control": {"type": "ephemeral"},
                }
            ],
            messages=[{"role": "user", "content": user_prompt}],
        )
    except APIError as exc:  # pragma: no cover - depende de rede
        raise AIUnavailable(str(exc)) from exc
    except Exception as exc:  # pragma: no cover - falha de SDK/rede
        raise AIUnavailable(f"Falha ao chamar a IA: {exc}") from exc

    text = next((b.text for b in response.content if b.type == "text"), "")
    try:
        data = json.loads(_extract_json(text))
        tasks = [GeneratedTask(**t) for t in data.get("tasks", [])]
    except (json.JSONDecodeError, TypeError, ValueError) as exc:
        raise AIUnavailable(f"Resposta da IA em formato inesperado: {exc}") from exc

    if not tasks:
        raise AIUnavailable("A IA não retornou tarefas.")
    return tasks, "ia"

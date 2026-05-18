# Brandcast Flow

**Gestão interna de tarefas, clientes e execução.**

> _"A intensidade distorce o tempo."_

Ferramenta interna da **Agência Brandcast** para transformar briefings em tarefas,
tarefas em entregas e entregas em resultado. Interface premium, escura e tecnológica,
seguindo a identidade visual da marca: intensidade, estratégia, execução e velocidade.

---

## ✦ O que tem dentro

- **Tela de login** impactante com a frase-conceito da Brandcast.
- **Dashboard** — "Execução em alta escala": métricas, gargalos e equipe.
- **Kanban** operacional com drag and drop (A fazer → Concluído).
- **Briefing Estratégico** — registre o contexto do cliente.
- **Geração de tarefas com IA** — a API da Claude transforma o briefing em um
  plano de execução, separado por área (Tráfego Pago, Criativo, Copy, etc.).
- **Equipe** (admin) — cadastre funcionários para assumir as tarefas.
- **Relatórios** — visão de performance operacional.
- **Clientes** — a carteira da agência.

## 🧱 Stack

| Camada   | Tecnologia                                   |
| -------- | -------------------------------------------- |
| Frontend | React + Vite + TypeScript                    |
| Backend  | FastAPI + SQLAlchemy                         |
| Banco    | SQLite (criado automaticamente)              |
| IA       | API da Claude (Anthropic) — `claude-opus-4-7`|
| Auth     | JWT                                          |

---

## 🚀 Como rodar

São dois processos: o **backend** (porta 8000) e o **frontend** (porta 5173).

### 1. Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env               # configure a chave da IA (opcional)
uvicorn app.main:app --reload --port 8000
```

O banco SQLite e os dados de exemplo (clientes, tarefas, briefing e equipe) são
criados automaticamente na primeira execução.

### 2. Frontend (React + Vite)

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse **http://localhost:5173**.

### 3. Acesso demo

| E-mail                            | Senha          | Papel |
| --------------------------------- | -------------- | ----- |
| `pedro@agenciabrandcast.com.br`   | `brandcast123` | Admin |
| `marina@agenciabrandcast.com.br`  | `brandcast123` | Time  |
| `rafa@agenciabrandcast.com.br`    | `brandcast123` | Time  |
| `bia@agenciabrandcast.com.br`     | `brandcast123` | Time  |

> O admin (Pedro) vê o menu **Equipe** e pode cadastrar novos funcionários para
> assumirem tarefas. Os demais acessos só veem o operacional.

---

## 🤖 Geração de tarefas com IA

A funcionalidade **"Gerar tarefas com IA"** usa a API da Claude.

1. Crie uma conta e gere uma chave em <https://console.anthropic.com/>.
2. No arquivo `backend/.env`, preencha:
   ```
   ANTHROPIC_API_KEY=sua-chave-aqui
   ```
3. Reinicie o backend.

> Sem a chave configurada, o app continua funcionando — a geração entrega um
> **plano base** de execução como fallback, sem travar a operação.

---

## 📂 Estrutura

```
Kanban/
├── backend/            FastAPI + SQLAlchemy
│   ├── app/
│   │   ├── main.py         App, CORS, seed
│   │   ├── models.py       Modelos ORM
│   │   ├── schemas.py      Contrato da API (Pydantic)
│   │   ├── ai.py           Integração com a API da Claude
│   │   ├── security.py     Hash de senha + JWT
│   │   └── routers/        auth, clients, tasks, briefings, reports
│   └── requirements.txt
└── frontend/           React + Vite + TypeScript
    └── src/
        ├── pages/          Login, Dashboard, Kanban, Briefings, Reports, Clients
        ├── components/     Layout, TaskCard, TaskModal, UI
        ├── styles/         theme.css — identidade visual Brandcast
        └── api/            cliente HTTP
```

---

_Brandcast Flow — Somos estratégia, execução e resultado._

# 🤖 AI Support Agent — E-Commerce

A production-grade AI customer support system with **RAG knowledge retrieval**, **Human-in-the-Loop approval**, and **live agent handoff** — all connected via real-time WebSockets. Built as a full-stack project to demonstrate how modern AI agents work in real business scenarios.

> **Live Demo:** [Try it here](https://your-live-url.com) &nbsp;|&nbsp; **Portfolio:** [Sunil Maharana](https://github.com/sunil8521)

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **RAG Knowledge Base** | Upload PDFs, CSVs, or text files. The agent chunks, embeds (PGVector), and retrieves relevant context before every answer. |
| **Smart Tool Calling** | Searches products, looks up orders, checks delivery status, cancels orders — all autonomously via LangGraph tool nodes. |
| **Human-in-the-Loop** | Dangerous actions (cancellations, refunds) trigger an approval popup. The customer must approve before the agent executes. Built with LangGraph's `interrupt`/`resume` pattern. |
| **Live Agent Handoff** | When the AI can't solve it, it creates a support ticket. A real human agent enters the SAME chat via WebSockets. Zero page reloads. |
| **Async Job Processing** | All AI inference runs on BullMQ workers with Redis — never blocking the main server. Document ingestion, embedding, and LLM calls are fully async. |
| **Persistent Memory** | Every conversation is checkpointed in MongoDB via LangGraph's `MongoDBSaver`. Users can close the tab and return — the AI remembers the full context. |
| **Admin Dashboard** | Full admin panel to manage tickets, view chat history, join customer conversations, and upload knowledge base documents. |
| **E-Commerce Store** | Complete storefront with product catalog, cart, checkout (Razorpay), order history, and profile management. |

---

## 🏗️ Architecture

<p align="center">
  <img src="image.png" alt="AI Support Agent Architecture" width="800" />
</p>

### How it works

1. **User sends a message** via the chat widget on the storefront
2. **Socket.IO Gateway** receives the message and pushes it into a **BullMQ + Redis** job queue
3. **Worker picks up the job** and invokes the **LangGraph Agent** (Gemini 2.5 Flash)
4. The agent decides what to do:
   - **RAG Lookup** → PGVector similarity search over uploaded knowledge base (policies, FAQs, docs)
   - **Human-in-the-Loop** → Sensitive action detected (e.g. cancel order) → approval card shown to user → user approves → action executes
   - **Live Agent Handoff** → Agent can't resolve → creates support ticket → human admin joins same chat thread via Socket.IO room
5. **Response flows back** through Socket.IO → rendered in the chat UI in real-time

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (App Router), TypeScript, Tailwind CSS |
| **Backend** | Node.js, Express, TypeScript |
| **AI Agent** | LangGraph, LangChain, Google Gemini 2.5 Flash |
| **Vector DB** | PGVector (Supabase PostgreSQL) |
| **Queue** | BullMQ + Redis |
| **Database** | PostgreSQL (Prisma ORM) |
| **Memory** | MongoDB (LangGraph MongoDBSaver) |
| **Real-Time** | Socket.IO |
| **Payments** | Razorpay |

---

## ⚙️ Local Setup

### Prerequisites

- Node.js 18+
- Redis server running locally (port 6379)
- PostgreSQL (Supabase recommended)
- MongoDB Atlas (or local)
- Google AI API key

### 1. Clone the repository

```bash
git clone https://github.com/sunil8521/ecommerce-ai-support-agent.git
cd ecommerce-ai-support-agent
```

### 2. Setup the Backend

```bash
cd backend
pnpm install
```

Create a `.env` file in the `backend/` directory:

```env
# ── Database (Supabase PostgreSQL) ──
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...

# ── Server ──
PORT=5000
ENVIRONMENT=development

# ── Google AI ──
GOOGLE_API_KEY=your_google_api_key
GOOGLE_APPLICATION_CREDENTIALS=key.json

# ── Redis (BullMQ) ──
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# ── MongoDB (LangGraph Memory) ──
MONGODB_URI=mongodb+srv://...

# ── Auth ──
JWT_SECRET=your_jwt_secret

# ── Razorpay ──
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx

# ── Frontend URL (CORS + AI prompt links) ──
FRONTEND_URL=http://localhost:3000
```

Run Prisma migrations and start the dev server:

```bash
pnpm prisma db push
pnpm run dev
```

### 3. Setup the Frontend

```bash
cd client
pnpm install
```

Create a `.env.local` file in the `client/` directory:

```env
# ── Backend API URL (used for API proxy + Socket.IO connection) ──
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the dev server:

```bash
pnpm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

---

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── graph/          # LangGraph agent definition
│   │   ├── lib/            # Tools, LLM init, Prisma, Vector DB, Redis
│   │   ├── routes/         # Express API routes
│   │   ├── workers/        # BullMQ workers (query processing, document loading)
│   │   ├── socket.ts       # Socket.IO server setup
│   │   └── app.ts          # Express app config
│   └── prisma/             # Prisma schema
│
├── client/
│   ├── app/
│   │   ├── page.tsx        # Landing page
│   │   ├── login/          # Auth pages
│   │   ├── store/          # E-commerce storefront
│   │   └── admin/          # Admin dashboard
│   ├── components/         # ChatWidget, shared UI
│   └── lib/                # Zustand stores, API helpers
│
└── image.png               # Architecture diagram
```

---

## 🚀 Deployment

Set these environment variables on your hosting platforms:

**Backend (Render / Railway / VPS):**
- All variables from the `.env` section above
- Set `FRONTEND_URL` to your deployed frontend URL

**Frontend (Vercel):**
- `NEXT_PUBLIC_API_URL` → your deployed backend URL

---

## 📄 License

MIT — Built by [Sunil Maharana](https://github.com/sunil8521)

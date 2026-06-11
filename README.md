# E-Commerce AI Support Agent

A production-grade AI support agent backend for e-commerce. Built with Node.js, LangGraph, and PostgreSQL (pgvector). Features asynchronous RAG document ingestion via BullMQ & Redis, and real-time Socket.IO updates for a scalable support pipeline.

## 🏗️ Architecture Overview

Our backend is built around a non-blocking, asynchronous architecture to handle heavy AI and LLM workflows efficiently. 

```mermaid
graph TD
    Client[Frontend Client] -->|Upload PDFs/CSVs| Express[Express Server]
    Client <-->|Real-time Progress| SocketIO[Socket.IO Server]
    
    Express -->|Create Job| BullMQ[BullMQ + Redis]
    BullMQ -->|Process Job| Worker[AI Worker Node]
    
    Worker -->|1. Route Intent| LangGraph[LangGraph Agent]
    
    LangGraph -->|Fetch Orders| Postgres[(Postgres DB)]
    LangGraph -->|RAG Search| VectorDB[(Vector DB / pgvector)]
    LangGraph -->|Check Payments| Razorpay[Razorpay API]
    
    Worker -->|Send Answer| SocketIO
```

## 🚀 Features
- **LangGraph Agent Routing:** Intelligently categorizes questions to handle policies vs order status.
- **Asynchronous RAG Ingestion:** Prevents API timeouts by shifting document parsing (PDF, CSV, TXT) and text splitting into background worker processes using BullMQ and Redis.
- **Native Vector DB:** Uses Supabase `pgvector` for robust and easily manageable similarity search.
- **Real-Time Websockets:** `Socket.IO` broadcasts live ingestion progress to the frontend.

## 🛠️ Tech Stack
- **Backend Core:** Node.js, Express, TypeScript
- **Queue System:** BullMQ, Redis
- **Database:** Prisma ORM, PostgreSQL (Supabase)
- **AI & RAG:** LangChain, LangGraph, pgvector
- **Real-Time Events:** Socket.IO
- **Frontend:** Next.js (App Router), Tailwind CSS

## ⚙️ Local Setup

1. **Clone the repository**
2. **Setup Redis and PostgreSQL (Supabase)**
3. **Configure Environment Variables** inside the `backend` directory:
   ```env
   DATABASE_URL=
   DIRECT_URL=
   REDIS_HOST=
   REDIS_PORT=
   GOOGLE_API_KEY=
   ```
4. **Run the Backend**
   ```bash
   cd backend
   pnpm install
   pnpm prisma db push
   pnpm run dev
   ```
5. **Run the Frontend**
   ```bash
   cd client
   pnpm install
   pnpm run dev
   ```

import React from 'react';
import Link from 'next/link';
import { Database, Zap, Layers, ArrowRight, GraduationCap, BookOpen, Cpu, ShoppingBag } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 md:py-36 relative overflow-hidden">
        {/* Ambient Blurs */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-200/30 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-violet-200/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-8">
          {/* Educational Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold shadow-sm">
            <GraduationCap className="w-3.5 h-3.5" />
            Educational Project — AI &amp; RAG System
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            AI-Powered Support for{' '}
            <span className="premium-gradient-text">E-Commerce</span>
          </h1>

          <p className="text-base md:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            We built an <strong className="text-slate-700">e-commerce platform</strong> but focused only on the <strong className="text-slate-700">AI support agent</strong> — not the full backend. The AI uses <strong className="text-slate-700">RAG</strong> (Retrieval-Augmented Generation) with LangGraph agents, pgvector similarity search, and async BullMQ workers to answer customer queries intelligently.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link href="/login" className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
              <ShoppingBag className="w-5 h-5" />
              Enter Store
            </Link>
          </div>

          {/* Built with tags */}
          <div className="flex items-center justify-center gap-3 pt-4 flex-wrap">
            <span className="text-xs text-slate-400 font-medium">Built with:</span>
            {['LangGraph', 'LangChain', 'Supabase', 'pgvector', 'BullMQ', 'Redis', 'Socket.IO', 'Next.js'].map((tech) => (
              <span key={tech} className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg shadow-sm">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </main>

      {/* What We Built */}
      <section className="py-20 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-700 text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5" />
              What We Built
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Only the AI — Not the Full Backend</h2>
            <p className="text-slate-500 text-base leading-relaxed">
              This e-commerce site doesn&apos;t have a real product database or payment system. We focused entirely on building a production-grade AI support pipeline that can be plugged into any store.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="premium-card premium-card-hover p-8">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-6">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Supabase &amp; pgvector</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                PostgreSQL with pgvector stores document embeddings for lightning-fast similarity search and RAG retrieval across product data.
              </p>
            </div>

            <div className="premium-card premium-card-hover p-8">
              <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 mb-6">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">LangGraph &amp; LangChain</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Stateful multi-actor LLM routing using LangGraph creates an autonomous agent with multi-turn conversation memory.
              </p>
            </div>

            <div className="premium-card premium-card-hover p-8">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 mb-6">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">BullMQ Workers</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Redis-backed async workers handle computationally expensive LLM generation and vector embedding without blocking the server.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5" />
            Architecture
          </div>
          <h2 className="text-2xl font-bold text-slate-900">User → Socket.IO → BullMQ → LangGraph Agent → pgvector RAG → Response</h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto leading-relaxed">
            Every user message is received via WebSocket, queued through BullMQ workers, processed by a LangGraph agent that queries pgvector for relevant documents, and streamed back in real-time.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-400">
        <div className="max-w-7xl mx-auto px-6">
          &copy; {new Date().getFullYear()} E-Commerce AI Support &mdash; An Educational RAG &amp; Agentic AI Study Project
        </div>
      </footer>
    </div>
  );
}

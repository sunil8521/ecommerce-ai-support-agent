'use client';

import React, { useEffect, useState } from 'react';
import { Ticket as TicketIcon, Clock, CheckCircle, AlertCircle, Bot, MessageSquare } from 'lucide-react';
import { getMyTickets, Ticket } from '@/lib/api';
import { useChatStore } from '@/lib/chat-store';

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { openChat } = useChatStore();

  useEffect(() => {
    async function loadTickets() {
      try {
        const data = await getMyTickets();
        setTickets(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load tickets');
      } finally {
        setLoading(false);
      }
    }
    loadTickets();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'ASSIGNED': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'WAITING_FOR_CUSTOMER': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'RESOLVED':
      case 'CLOSED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <AlertCircle className="w-3.5 h-3.5" />;
      case 'ASSIGNED': return <Clock className="w-3.5 h-3.5" />;
      case 'WAITING_FOR_CUSTOMER': return <MessageSquare className="w-3.5 h-3.5" />;
      case 'RESOLVED':
      case 'CLOSED': return <CheckCircle className="w-3.5 h-3.5" />;
      default: return <AlertCircle className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Support Tickets</h1>
        <p className="text-sm text-slate-500 mt-1">View and track the status of your support requests.</p>
      </div>

      {/* AI Bot Recommendation Banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-violet-600 rounded-2xl p-6 mb-8 text-white shadow-lg flex flex-col md:flex-row items-center gap-6">
        <div className="w-16 h-16 shrink-0 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
          <Bot className="w-8 h-8 text-white" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-lg font-bold mb-1">Get Instant Help with NovaBuy Bot</h3>
          <p className="text-indigo-100 text-sm leading-relaxed max-w-2xl">
            Did you know? You don&apos;t have to wait for a human agent! Use our intelligent AI Chat Bot in the bottom right corner to instantly resolve order issues, process returns, or ask product questions.
          </p>
        </div>
        <button 
          onClick={() => openChat()}
          className="shrink-0 bg-white text-indigo-600 px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-sm cursor-pointer"
        >
          Chat Now
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-sm font-medium">
          {error}
        </div>
      ) : tickets.length === 0 ? (
        <div className="premium-card p-12 text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <TicketIcon className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">No Support Tickets</h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            You haven&apos;t created any support tickets yet. If you need help, try asking our AI assistant first!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="premium-card premium-card-hover p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(ticket.status)}`}>
                    {getStatusIcon(ticket.status)}
                    {ticket.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs font-mono text-slate-400">ID: {ticket.id.slice(0, 8)}</span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 line-clamp-2">
                  {ticket.reason}
                </h3>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-xs text-slate-400 font-medium mb-1">Created on</p>
                <p className="text-sm font-semibold text-slate-700">
                  {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

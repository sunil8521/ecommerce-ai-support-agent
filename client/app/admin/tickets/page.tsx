'use client';

import React, { useState, useEffect } from 'react';
import { Ticket, Clock, CheckCircle2, AlertCircle, ArrowRight, Loader2, RefreshCw, MessageSquare, User } from 'lucide-react';
import { useAdminSocketStore } from '@/lib/admin-socket-store';
import Link from 'next/link';

interface SupportTicket {
  id: string;
  threadId: string;
  reason: string;
  status: 'OPEN' | 'ASSIGNED' | 'WAITING_FOR_CUSTOMER' | 'RESOLVED' | 'CLOSED';
  userId: string | null;
  user: { fullName: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const { socket, joinRoom } = useAdminSocketStore();

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    if (!socket) return;
    joinRoom('admin-room');

    const handleNewTicket = (ticket: any) => {
      setTickets((prev) => [
        {
          ...ticket,
          user: null,
          updatedAt: ticket.createdAt,
        },
        ...prev,
      ]);
    };

    socket.on('new-ticket', handleNewTicket);

    return () => {
      socket.off('new-ticket', handleNewTicket);
    };
  }, [socket, joinRoom]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/tickets');
      const data = await res.json();
      if (data.success) {
        setTickets(data.tickets);
      }
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      OPEN: 'bg-amber-50 text-amber-700',
      ASSIGNED: 'bg-indigo-50 text-indigo-700',
      WAITING_FOR_CUSTOMER: 'bg-sky-50 text-sky-700',
      RESOLVED: 'bg-emerald-50 text-emerald-700',
      CLOSED: 'bg-slate-100 text-slate-600',
    };
    return (
      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${colors[status] || colors.OPEN}`}>
        {status.replace(/_/g, ' ')}
      </span>
    );
  };

  const openCount = tickets.filter((t) => t.status === 'OPEN').length;
  const assignedCount = tickets.filter((t) => t.status === 'ASSIGNED').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-5 rounded-xl border border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2 mb-1">
            <Ticket className="w-5 h-5 text-indigo-600" />
            Support Tickets
          </h1>
          <p className="text-slate-500 text-sm">
            Manage escalated conversations from the AI agent.
            {openCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 uppercase tracking-wider">
                {openCount} open
              </span>
            )}
            {assignedCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 uppercase tracking-wider">
                {assignedCount} active chats
              </span>
            )}
          </p>
        </div>
        <button
          onClick={fetchTickets}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <span className="text-sm text-slate-500 ml-2">Loading tickets...</span>
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600">No support tickets yet</p>
            <p className="text-xs text-slate-400 mt-1">Tickets will appear here when the AI agent escalates a conversation.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="flex items-center gap-5 p-5 hover:bg-slate-50/50 transition-colors">
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-xs font-mono text-slate-400">
                      #{ticket.id.slice(-8).toUpperCase()}
                    </span>
                    {statusBadge(ticket.status)}
                  </div>
                  <p className="text-sm font-medium text-[#0F172A] truncate mb-2">{ticket.reason}</p>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      Thread: {ticket.threadId.substring(0, 8)}...
                    </span>
                    {ticket.user && (
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-indigo-500" /> 
                        {ticket.user.fullName}
                      </span>
                    )}
                    <span>
                      {new Date(ticket.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                {/* Right Side Actions */}
                <div className="shrink-0">
                  <Link
                    href={`/admin/tickets/${ticket.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-all shadow-sm"
                  >
                    {ticket.status === 'OPEN' ? 'Take Over' : 'View Chat'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

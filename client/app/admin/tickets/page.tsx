'use client';

import React, { useState, useEffect } from 'react';
import { Ticket, Clock, CheckCircle2, AlertCircle, ArrowRight, Loader2, RefreshCw, MessageSquare, User } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useAdminSocketStore } from '@/lib/admin-socket-store';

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

const statusConfig = {
  OPEN: {
    label: 'Open',
    icon: AlertCircle,
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-100',
    dot: 'bg-amber-500',
  },
  ASSIGNED: {
    label: 'Assigned',
    icon: MessageSquare,
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-100',
    dot: 'bg-blue-500',
  },
  WAITING_FOR_CUSTOMER: {
    label: 'Waiting for Customer',
    icon: Clock,
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-100',
    dot: 'bg-purple-500',
  },
  RESOLVED: {
    label: 'Resolved',
    icon: CheckCircle2,
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-100',
    dot: 'bg-emerald-500',
  },
  CLOSED: {
    label: 'Closed',
    icon: CheckCircle2,
    bg: 'bg-slate-50',
    text: 'text-slate-600',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
  },
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const { socket, joinRoom, leaveRoom } = useAdminSocketStore();

  // Fetch tickets on mount
  useEffect(() => {
    fetchTickets();
  }, []);

  // Listen for real-time new tickets from admin socket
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
      // We don't necessarily leave the room here, as the admin might still want notifications
      // while elsewhere in the dashboard, but if we wanted to: leaveRoom('admin-room');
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



  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const openCount = tickets.filter((t) => t.status === 'OPEN').length;
  const assignedCount = tickets.filter((t) => t.status === 'ASSIGNED').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Support Tickets</h1>
          <p className="text-slate-500 text-sm">
            Manage escalated conversations from the AI agent.
            {openCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-100">
                {openCount} open
              </span>
            )}
            {assignedCount > 0 && (
              <span className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                {assignedCount} active chats
              </span>
            )}
          </p>
        </div>
        <button
          onClick={fetchTickets}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {(['OPEN', 'ASSIGNED', 'WAITING_FOR_CUSTOMER', 'RESOLVED'] as const).map((status) => {
          const config = statusConfig[status];
          const count = tickets.filter((t) => t.status === status).length;
          return (
            <div key={status} className="premium-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2 h-2 rounded-full ${config.dot}`} />
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{config.label}</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{count}</p>
            </div>
          );
        })}
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-sm text-muted ml-2">Loading tickets...</span>
        </div>
      ) : tickets.length === 0 ? (
        <div className="premium-card p-12 text-center">
          <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-600">No support tickets yet</p>
          <p className="text-xs text-slate-400 mt-1">Tickets will appear here when the AI agent escalates a conversation.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => {
            const config = statusConfig[ticket.status];
            const StatusIcon = config.icon;

            return (
              <div key={ticket.id} className="premium-card flex items-center gap-5 p-5 hover:border-slate-300 transition-colors">
                {/* Status Icon */}
                <div className={`w-12 h-12 rounded-2xl ${config.bg} flex items-center justify-center shrink-0`}>
                  <StatusIcon className={`w-6 h-6 ${config.text}`} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-slate-900 truncate mb-1.5">{ticket.reason}</p>
                  <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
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
                    <span>{formatDate(ticket.createdAt)}</span>
                  </div>
                </div>

                {/* Right Side Actions */}
                <div className="flex items-center gap-4 shrink-0">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${config.bg} ${config.text} border ${config.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                    {config.label}
                  </span>

                  <a
                    href={`/admin/tickets/${ticket.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-primary hover:bg-indigo-50 text-slate-700 hover:text-primary text-sm font-bold transition-all cursor-pointer shadow-sm"
                  >
                    {ticket.status === 'OPEN' ? 'Take Over' : 'View Chat'}
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

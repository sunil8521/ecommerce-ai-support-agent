'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getMyTickets, Ticket } from '@/lib/api';
import { useChatStore } from '@/lib/chat-store';
import {
  Ticket as TicketIcon,
  ArrowLeft,
  Clock,
  UserCheck,
  MessageCircle,
  CheckCircle2,
  XCircle,
  Headset,
} from 'lucide-react';

const statusConfig: Record<string, any> = {
  OPEN: { label: 'Open', color: 'badge-warning', icon: Clock },
  ASSIGNED: { label: 'Assigned', color: 'badge-info', icon: UserCheck },
  WAITING_FOR_CUSTOMER: {
    label: 'Waiting',
    color: 'badge-info',
    icon: MessageCircle,
  },
  RESOLVED: { label: 'Resolved', color: 'badge-success', icon: CheckCircle2 },
  CLOSED: { label: 'Closed', color: 'badge-danger', icon: XCircle },
};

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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/store"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to store
      </Link>

      <h1 className="text-2xl font-bold text-[#0F172A] mb-2 flex items-center gap-2">
        <TicketIcon className="w-6 h-6 text-indigo-600" />
        Support Tickets
      </h1>
      <p className="text-slate-500 mb-6">
        Track your support requests and their status.
      </p>

      {/* AI Chat Banner integrated with Target logic */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100 mb-8">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <Headset className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="font-semibold text-indigo-900 text-sm mb-0.5">
              Need help?
            </p>
            <p className="text-indigo-700 text-sm max-w-md">
              Use our AI chat assistant for instant support with orders, returns, or product questions!
            </p>
          </div>
        </div>
        <button 
          onClick={() => openChat()}
          className="shrink-0 bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          Chat Now
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-sm font-medium mb-6">
          {error}
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
          <TicketIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-1">
            No tickets yet
          </h3>
          <p className="text-slate-400 text-sm">
            Your support tickets will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const config = statusConfig[ticket.status] || statusConfig['OPEN'];
            const StatusIcon = config.icon;
            return (
              <div
                key={ticket.id}
                className="premium-card p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-xs font-mono text-slate-400">
                        #{ticket.id.slice(-8).toUpperCase()}
                      </p>
                      <span className={config.color}>
                        <StatusIcon className="w-3 h-3" />
                        {config.label}
                      </span>
                    </div>
                    <p className="font-medium text-[#0F172A] text-sm">
                      {ticket.reason}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Created{' '}
                      {new Date(ticket.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

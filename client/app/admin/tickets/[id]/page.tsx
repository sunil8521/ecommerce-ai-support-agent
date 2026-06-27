'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Send, UserCheck, CheckCircle2, Ticket, Loader2, Bot } from 'lucide-react';
import { useAdminSocketStore } from '@/lib/admin-socket-store';
import clsx from 'clsx';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isHuman?: boolean;
}

export default function TicketChatPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;

  const [ticket, setTicket] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const { socket, joinRoom, leaveRoom } = useAdminSocketStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTicketAndHistory();
  }, [ticketId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchTicketAndHistory = async () => {
    try {
      const res = await fetch('/api/tickets');
      const data = await res.json();
      const currentTicket = data.tickets.find((t: any) => t.id === ticketId);
      
      if (!currentTicket) {
        router.push('/admin/tickets');
        return;
      }

      setTicket(currentTicket);

      const historyRes = await fetch(`/api/threads/${currentTicket.threadId}/messages`);
      const historyData = await historyRes.json();
      
      if (historyData.success) {
        const history = historyData.messages.map((m: any) => ({
          id: Math.random().toString(),
          role: m.role,
          content: m.content,
          isHuman: m.role === 'human' || (m.role === 'assistant' && m.isHuman)
        }));
        setMessages(history);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!socket || !ticket) return;

    joinRoom(ticket.threadId);
    
    const handleHumanMessage = (data: { role: string, content: string }) => {
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        role: data.role as 'user' | 'assistant',
        content: data.content,
        isHuman: data.role === 'assistant'
      }]);
    };

    const handleTicketResolved = (data: { message: string }) => {
      setTicket((prev: any) => prev ? { ...prev, status: 'RESOLVED' } : prev);
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        role: 'system',
        content: `⚠️ ${data.message}`,
        isHuman: false
      } as any]);
    };

    socket.on('human-message-receive', handleHumanMessage);
    socket.on('ticket-resolved', handleTicketResolved);

    return () => {
      socket.off('human-message-receive', handleHumanMessage);
      socket.off('ticket-resolved', handleTicketResolved);
      leaveRoom(ticket.threadId);
    };
  }, [socket, ticket, joinRoom, leaveRoom]);

  const updateStatus = async (status: string) => {
    setActionLoading(status);
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        setTicket(data.ticket);
        if (status === 'RESOLVED') {
          router.push('/admin/tickets');
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading('');
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !socket || !ticket) return;

    socket.emit('admin-message', {
      checkPointId: ticket.threadId,
      content: inputValue.trim()
    });

    setInputValue('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Chat header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/admin/tickets')}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="font-semibold text-[#0F172A] text-sm">
              {ticket.reason}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Thread: {ticket.threadId.slice(-8)} &bull; User: {ticket.user?.fullName || 'Guest'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {ticket.status === 'OPEN' && (
            <button
              onClick={() => updateStatus('ASSIGNED')}
              disabled={actionLoading === 'ASSIGNED'}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
            >
              {actionLoading === 'ASSIGNED' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
              Assign to Me
            </button>
          )}
          {(ticket.status === 'ASSIGNED' || ticket.status === 'WAITING_FOR_CUSTOMER') && (
            <button
              onClick={() => updateStatus('RESOLVED')}
              disabled={actionLoading === 'RESOLVED'}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm"
            >
              {actionLoading === 'RESOLVED' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              Resolve
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50">
        {messages.length === 0 && (
          <div className="text-center text-slate-400 py-12">
            <Ticket className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">
              No messages yet. Start the conversation.
            </p>
          </div>
        )}
        {messages.map((msg, idx) => {
          if (msg.role === 'system') {
            return (
              <div key={idx} className="flex justify-center my-3">
                <div className="bg-slate-100 border border-slate-200 text-slate-500 text-[11px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-2">
                   <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                   {msg.content.replace('⚠️ ', '')}
                </div>
              </div>
            );
          }

          const isCustomer = msg.role === 'user';
          const isAi = !isCustomer && !msg.isHuman;
          const isAdmin = !isCustomer && msg.isHuman;

          return (
            <div
              key={idx}
              className={clsx(
                "flex gap-3 max-w-[75%]",
                !isCustomer ? "ml-auto flex-row-reverse" : ""
              )}
            >
              <div
                className={clsx(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold shadow-sm",
                  isCustomer && "bg-slate-200 text-slate-700",
                  isAi && "bg-purple-100 text-purple-700",
                  isAdmin && "bg-indigo-100 text-indigo-700"
                )}
              >
                {isCustomer ? 'U' : isAdmin ? 'A' : <Bot className="w-4 h-4" />}
              </div>
              <div
                className={clsx(
                  "rounded-2xl px-4 py-3 text-sm shadow-sm",
                  isCustomer && "bg-white border border-slate-200 text-[#0F172A] rounded-tl-sm",
                  isAi && "bg-purple-50 text-purple-900 border border-purple-100 rounded-tr-sm",
                  isAdmin && "bg-indigo-600 text-white rounded-tr-sm"
                )}
              >
                {!isCustomer && (
                  <p className={clsx(
                    "text-[10px] font-bold mb-1 uppercase tracking-wider",
                    isAdmin ? "text-indigo-200" : "text-purple-500"
                  )}>
                    {isAdmin ? 'Human Agent' : 'Support Assistant'}
                  </p>
                )}
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {ticket.status === 'ASSIGNED' ? (
        <div className="px-4 sm:px-6 py-4 border-t border-slate-200 bg-white">
          <form onSubmit={handleSend} className="flex gap-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message to the customer..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all font-medium placeholder:text-slate-400 text-slate-900"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="px-5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <p className="text-sm text-slate-500 flex items-center justify-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-slate-400" />
            {ticket.status === 'OPEN' ? 'Take over this ticket to chat with the customer.' : 'This ticket is closed or resolved.'}
          </p>
        </div>
      )}
    </div>
  );
}

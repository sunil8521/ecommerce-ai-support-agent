'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Send, User, Headset, CheckCircle2, Clock, Bot, Loader2 } from 'lucide-react';
import { Socket } from 'socket.io-client';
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
      // Fetch tickets to find this one (quick hack since we don't have a GET /tickets/:id yet)
      const res = await fetch('/api/tickets');
      const data = await res.json();
      const currentTicket = data.tickets.find((t: any) => t.id === ticketId);
      
      if (!currentTicket) {
        router.push('/admin/tickets');
        return;
      }

      setTicket(currentTicket);

      // Fetch AI chat history
      const historyRes = await fetch(`/api/threads/${currentTicket.threadId}/messages`);
      const historyData = await historyRes.json();
      
      if (historyData.success) {
        const history = historyData.messages.map((m: any) => ({
          id: Math.random().toString(),
          role: m.role,
          content: m.content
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
        role: 'system', // or assistant, but we don't have a system UI in admin panel yet, let's use assistant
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

  const handleTakeOver = async () => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ASSIGNED' })
      });
      const data = await res.json();
      if (data.success) {
        setTicket(data.ticket);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolve = async () => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RESOLVED' })
      });
      const data = await res.json();
      if (data.success) {
        setTicket(data.ticket);
        router.push('/admin/tickets');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !socket || !ticket) return;

    // Send to user
    socket.emit('admin-message', {
      checkPointId: ticket.threadId,
      content: inputValue.trim()
    });

    setInputValue('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col premium-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/admin/tickets')}
            className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-bold text-slate-900 line-clamp-2">
              Ticket: {ticket.reason}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Thread: {ticket.threadId} &bull; User: {ticket.user?.fullName || 'Guest'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className={clsx(
            "text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border",
            ticket.status === 'ASSIGNED' ? "bg-blue-50 text-blue-700 border-blue-200" : 
            ticket.status === 'OPEN' ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-50 text-slate-700 border-slate-200"
          )}>
            {ticket.status}
          </span>
          {ticket.status === 'OPEN' && (
            <button
              onClick={handleTakeOver}
              className="flex items-center gap-2 whitespace-nowrap px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-bold rounded-xl shadow-md shadow-indigo-200 transition-all cursor-pointer hover:scale-105 active:scale-95"
            >
              <Headset className="w-4 h-4" />
              Take Over Chat
            </button>
          )}
          {ticket.status === 'ASSIGNED' && (
            <button
              onClick={handleResolve}
              className="flex items-center gap-2 whitespace-nowrap px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold rounded-xl shadow-md shadow-emerald-200 transition-all cursor-pointer hover:scale-105 active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              Resolve Issue
            </button>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={clsx(
              "flex gap-3 max-w-[75%]",
              msg.role === 'assistant' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={clsx(
              "w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm",
              msg.role === 'user' ? "bg-slate-200 text-slate-600" : 
              msg.isHuman ? "bg-emerald-500 text-white" : "bg-primary text-white"
            )}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : 
               msg.isHuman ? <Headset className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            
            <div>
              <span className={clsx(
                "text-[11px] font-semibold text-slate-400 mb-1 block",
                msg.role === 'assistant' ? "text-right" : ""
              )}>
                {msg.role === 'user' ? 'Customer' : msg.isHuman ? 'Customer Care (You)' : 'AI Agent'}
              </span>
              <div className={clsx(
                "p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap",
                msg.role === 'user'
                  ? "bg-white text-slate-800 border border-slate-200 rounded-tl-none"
                  : msg.role === 'system' || msg.content.startsWith('⚠️')
                    ? "bg-slate-200 text-slate-700 font-semibold"
                    : msg.isHuman 
                      ? "bg-emerald-500 text-white rounded-tr-none"
                      : "bg-primary text-white rounded-tr-none"
              )}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      {ticket.status === 'ASSIGNED' ? (
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message to the customer..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="px-5 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium shadow-sm disabled:opacity-50 transition-colors flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      ) : (
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
            <Clock className="w-4 h-4" />
            {ticket.status === 'OPEN' ? 'Take over this ticket to chat with the customer.' : 'This ticket is closed/resolved.'}
          </p>
        </div>
      )}
    </div>
  );
}

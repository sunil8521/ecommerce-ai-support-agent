'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2, RotateCcw, Headset, Database, Zap, AlertTriangle, Check, X as XIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { useChatStore, QUICK_ACTIONS } from '@/lib/chat-store';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';

export default function ChatWidget() {
  const {
    isOpen,
    setIsOpen,
    openChat,
    messages,
    isTyping,
    sendMessage,
    endChat,
    isLoadingHistory,
    pendingApproval,
    sendApprovalResponse,
    isAssignedToHuman,
    isResolved,
    currentBotAction
  } = useChatStore();

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages or typing status updates
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    sendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleQuickAction = (message: string) => {
    sendMessage(message);
  };

  const renderMessageContent = (content: string, isUser: boolean) => {
    if (isUser) return content;
    
    return (
      <div className="prose-sm">
        <ReactMarkdown
          components={{
            p: ({ node, children, ...props }) => <p className="mb-2 last:mb-0 leading-relaxed" {...props}>{children}</p>,
            strong: ({ node, children, ...props }) => <strong className="font-bold text-indigo-950" {...props}>{children}</strong>,
            a: ({ node, children, href, ...props }) => {
              if (href === '#') {
                const text = Array.isArray(children) ? children.join('') : String(children);
                return (
                  <button
                    onClick={() => handleQuickAction(text)}
                    className="block w-full text-left mt-2 px-3 py-2 text-sm bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 hover:border-indigo-200 text-indigo-700 font-medium rounded-lg transition-colors cursor-pointer shadow-sm active:scale-[0.98]"
                  >
                    {children}
                  </button>
                );
              }
              return <Link href={href || '#'} className="text-indigo-600 hover:underline font-semibold">{children}</Link>;
            },
            ul: ({ node, children, ...props }) => <ul className="my-2 space-y-2" {...props}>{children}</ul>,
            li: ({ node, children, ...props }) => <li className="ml-4 list-disc marker:text-indigo-400 pl-1" {...props}>{children}</li>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  };

  const handleEndChat = () => {
    endChat();
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => openChat()}
        className={clsx(
          "fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-full shadow-lg shadow-indigo-100 hover:scale-105 active:scale-95 transition-all z-50 flex items-center justify-center cursor-pointer",
          isOpen && "hidden"
        )}
      >
        <Headset className="w-6 h-6" strokeWidth={2} />
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 w-[400px] h-[700px] max-h-[85vh] flex flex-col z-50 bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-100"
          >
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className={clsx("w-9 h-9 rounded-xl flex items-center justify-center shadow-inner", isAssignedToHuman ? "bg-emerald-500/20" : "bg-white/20")}>
                  {isAssignedToHuman ? <Headset className="w-5 h-5 text-white" strokeWidth={2} /> : <Bot className="w-5 h-5 text-white" strokeWidth={2} />}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{isAssignedToHuman ? "Human Agent" : "Support Assistant"}</h3>
                  <p className="text-[11px] text-indigo-100 font-medium">
                    {isAssignedToHuman ? (
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Active</span>
                    ) : (
                      "Online \u2022 Replies instantly"
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={2} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
              {/* Loading previous messages spinner */}
              {isLoadingHistory && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                  <span className="text-xs text-muted ml-2 font-medium">Loading conversation...</span>
                </div>
              )}

              {/* Greeting + Quick Actions — shown when no messages */}
              {!isLoadingHistory && messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-5">
                 
                  <div>
                    <p className="text-slate-900 font-bold text-base">How can I help you today?</p>
                    <p className="text-xs text-muted mt-2 leading-relaxed">
                      I can help with products, orders, policies, and more. Pick a topic or type your question.
                    </p>
                  </div>
                  {/* Quick Action Buttons */}
                  <div className="w-full space-y-2">
                    {QUICK_ACTIONS.map((action) => (
                      <button
                        key={action.label}
                        onClick={() => handleQuickAction(action.message)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all text-left cursor-pointer group"
                      >
                        <span className="text-lg">{action.icon}</span>
                        <span className="text-sm font-medium text-slate-700 group-hover:text-indigo-700 transition-colors">
                          {action.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Messages */}
              {messages.map((msg) => {
                if (msg.role === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center my-3 w-full">
                      {msg.content.includes("RESOLVED") ? (
                        <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                          • ISSUE RESOLVED
                        </div>
                      ) : msg.content.includes("HUMAN AGENT JOINED") ? (
                        <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          HUMAN AGENT JOINED
                        </div>
                      ) : (msg.content.includes("Ticket") || msg.content.includes("agent") || msg.content.includes("Escalating")) ? (
                        <div className="w-[85%] bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[13px] px-4 py-3 rounded-xl shadow-sm flex items-start gap-2.5">
                           <div className="mt-0.5"><Headset className="w-4 h-4 flex-shrink-0" /></div>
                           <span className="leading-relaxed font-medium">{msg.content}</span>
                        </div>
                      ) : (msg.content.includes("cancel") || msg.content.includes("success") || msg.content.includes("✅")) ? (
                        <div className="w-[85%] bg-white border border-slate-200 text-slate-700 text-[13px] px-3.5 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-start gap-2">
                           <span className="text-emerald-500">✅</span>
                           <span className="leading-relaxed">{msg.content}</span>
                        </div>
                      ) : msg.content.includes("User clicked") ? (
                        <div className="flex items-center gap-2 text-[11.5px] text-slate-400 italic w-full pl-12">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                          {msg.content}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11.5px] text-slate-400 italic w-full pl-12">
                          <RotateCcw className="w-3 h-3 text-slate-300" />
                          {msg.content}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                <div
                  key={msg.id}
                  className={clsx(
                    "flex gap-3",
                    msg.role === 'user' ? "ml-auto flex-row-reverse max-w-[85%]" : "max-w-[85%]"
                  )}
                >
                  <div className={clsx(
                    "w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border",
                    msg.role === 'user' 
                      ? "bg-purple-50 text-[#9333ea] border-purple-100" 
                      : (msg.isHuman ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]" : "bg-purple-50 text-[#9333ea] border-purple-100")
                  )}>
                    {msg.role === 'user' ? (
                      <User className="w-4 h-4" strokeWidth={2.5} />
                    ) : (
                      msg.isHuman ? <Headset className="w-4 h-4" strokeWidth={2.5} /> : <Bot className="w-4 h-4" strokeWidth={2.5} />
                    )}
                  </div>
                  <div className={clsx(
                    "p-3.5 rounded-2xl text-[13px] leading-relaxed shadow-sm",
                    msg.role === 'user'
                      ? "bg-[#9333ea] text-white rounded-tr-sm"
                      : "bg-white text-slate-700 border border-slate-200 rounded-tl-sm"
                  )}>
                    {msg.isHuman && <div className="text-[#059669] font-bold text-[11px] mb-1">Human Agent</div>}
                    {renderMessageContent(msg.content, msg.role === 'user')}
                  </div>
                </div>
              )})}

              {isTyping && (
                <div className="flex gap-3 max-w-[85%]">
                  <div className="w-8 h-8 rounded-full bg-purple-50 text-[#9333ea] border border-purple-100 flex-shrink-0 flex items-center justify-center shadow-sm">
                    <Bot className="w-4 h-4" strokeWidth={2.5} />
                  </div>
                  <div className="bg-white border border-slate-200 text-slate-700 p-3.5 rounded-2xl rounded-tl-sm flex items-center gap-2 shadow-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-[#9333ea]" strokeWidth={2} />
                    <span className="text-[13px] text-slate-400 italic">
                      {currentBotAction ? currentBotAction : "Thinking..."}
                    </span>
                  </div>
                </div>
              )}

              {/* Approval Card */}
              {pendingApproval && (
                <div className="flex gap-3 max-w-[95%]">
                  <div className="w-8 h-8 rounded-full bg-purple-50 text-[#9333ea] border border-purple-100 flex-shrink-0 flex items-center justify-center shadow-sm mt-1">
                    <Bot className="w-4 h-4" strokeWidth={2.5} />
                  </div>
                  <div className="bg-[#FFFBEB] border border-[#FDE68A] text-slate-800 p-4 rounded-xl rounded-tl-sm shadow-sm w-full">
                    <div className="font-bold text-[13px] text-[#D97706] mb-1.5 flex items-center gap-1.5">
                       <AlertTriangle className="w-4 h-4" strokeWidth={2.5} /> 
                       {pendingApproval.message.includes('?') ? pendingApproval.message.split('?')[0] + '?' : 'Action Required'}
                    </div>
                    <div className="text-[12.5px] mb-4 leading-relaxed font-medium text-[#D97706] opacity-90 whitespace-pre-wrap ml-5">
                      {pendingApproval.message.includes('?') ? pendingApproval.message.substring(pendingApproval.message.indexOf('?') + 1).trim() : pendingApproval.message}
                    </div>
                    
                    <div className="flex gap-2 ml-5">
                      <button 
                        onClick={() => sendApprovalResponse(true)}
                        className="flex-1 bg-[#EA580C] hover:bg-orange-700 text-white text-[13px] font-semibold py-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Check className="w-4 h-4" strokeWidth={3} /> Approve
                      </button>
                      <button 
                        onClick={() => sendApprovalResponse(false)}
                        className="flex-1 bg-white hover:bg-orange-50 text-[#EA580C] border border-[#EA580C] text-[13px] font-semibold py-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <XIcon className="w-4 h-4" strokeWidth={3} /> Deny
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* End Chat button — shown when there are messages and NOT resolved (because resolved has big button) */}
              {messages.length > 0 && !isTyping && !isResolved && (
                <div className="flex justify-center pt-2">
                  <button
                    onClick={handleEndChat}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 text-xs font-semibold transition-all cursor-pointer border border-slate-200 hover:border-rose-200"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                    End Chat
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            {isResolved ? (
              <div className="p-4 bg-white border-t border-slate-100 flex flex-col items-center justify-center gap-2">
                <p className="text-xs font-semibold text-slate-500 mb-1">This conversation has ended.</p>
                <button
                  onClick={handleEndChat}
                  className="flex items-center gap-1.5 px-6 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 hover:border-rose-300 text-sm font-semibold transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={2} />
                  Start New Chat
                </button>
              </div>
            ) : (
              <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-4 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all font-medium"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isTyping || pendingApproval !== null}
                    className="absolute right-2 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

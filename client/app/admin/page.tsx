'use client';

import { useAuth } from '@/lib/auth-context';
import { getDocuments } from '@/lib/api';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  MessageSquare,
  Database,
  Ticket,
  TrendingUp,
  Activity,
  ArrowRight
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [docCount, setDocCount] = useState<number>(0);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const docs = await getDocuments();
        setDocCount(docs.length);
      } catch (err) {
        console.error("Failed to fetch documents", err);
      }
    };
    fetchDocs();
  }, []);

  const stats = [
    {
      label: 'Total Users',
      value: '1,284',
      change: '+12%',
      icon: Users,
      color: 'from-blue-500 to-indigo-500',
    },
    {
      label: 'Orders Today',
      value: '48',
      change: '+8%',
      icon: ShoppingCart,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      label: 'AI Conversations',
      value: '326',
      change: '+24%',
      icon: MessageSquare,
      color: 'from-violet-500 to-purple-500',
    },
    {
      label: 'Active Tickets',
      value: '12',
      change: '-3',
      icon: Ticket,
      color: 'from-amber-500 to-orange-500',
    },
    {
      label: 'Documents',
      value: docCount.toString(),
      change: 'Active',
      icon: Database,
      color: 'from-cyan-500 to-sky-500',
    },
    {
      label: 'Uptime',
      value: '99.9%',
      change: 'Stable',
      icon: Activity,
      color: 'from-rose-500 to-pink-500',
    },
  ];

  return (
    <div>
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#0F172A] mb-1">
          Welcome back, {user?.fullName?.split(' ')[0] || 'Admin'}
        </h1>
        <p className="text-slate-500">
          Here&apos;s what&apos;s happening with your AI support system today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}
              >
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  stat.change.startsWith('+')
                    ? 'bg-emerald-50 text-emerald-600'
                    : stat.change.startsWith('-')
                      ? 'bg-red-50 text-red-600'
                      : 'bg-slate-50 text-slate-600'
                }`}
              >
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-[#0F172A] mb-0.5">
              {stat.value}
            </p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/admin/vector-db"
            className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <Database className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="font-medium text-[#0F172A] text-sm">
                Upload Documents
              </p>
              <p className="text-xs text-slate-500">Add to knowledge base</p>
            </div>
          </Link>
          <Link
            href="/admin/tickets"
            className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:border-violet-300 hover:bg-violet-50/50 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <Ticket className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="font-medium text-[#0F172A] text-sm">
                View Tickets
              </p>
              <p className="text-xs text-slate-500">Handle support requests</p>
            </div>
          </Link>
          <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Activity className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-medium text-[#0F172A] text-sm">
                System Status
              </p>
              <p className="text-xs text-emerald-600 font-medium">
                All systems operational
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Note from original support_agent dashboard */}
      <div className="rounded-xl border border-indigo-100 p-5 mt-8" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)' }}>
        <p className="text-sm text-indigo-800 font-medium">
          💡 <strong>Note:</strong> This admin panel manages only the AI infrastructure — policy documents for RAG, vector embeddings, and system health monitoring. The e-commerce product data comes from the store backend.
        </p>
      </div>
    </div>
  );
}

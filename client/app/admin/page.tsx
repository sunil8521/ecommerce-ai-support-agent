import React from 'react';
import Link from 'next/link';
import { FileText, Upload, Activity, Ticket, ArrowRight } from 'lucide-react';
import { getDocuments } from '@/lib/api';

export default async function AdminPage() {
  const policies = await getDocuments();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-bold uppercase tracking-wider">
            AI Only
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">AI Admin Panel</h1>
        <p className="text-slate-500 text-sm leading-relaxed max-w-2xl">
          Welcome to the AI infrastructure management panel. Monitor your system health, manage support tickets, and upload vector embeddings all from here.
        </p>
      </div>

      {/* High Level Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">        <div className="premium-card p-6 flex flex-col justify-between hover:border-amber-200 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Ticket className="w-5 h-5"/></div>
              <h3 className="font-semibold text-slate-800">Support Tickets</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-4 mb-1">Dashboard</p>
            <p className="text-sm text-slate-500">Manage escalated requests</p>
          </div>
          <Link href="/admin/tickets" className="mt-6 flex items-center text-sm font-medium text-amber-600 hover:text-amber-700 w-max">
            Manage tickets <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="premium-card p-6 flex flex-col justify-between hover:border-blue-200 transition-colors">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FileText className="w-5 h-5"/></div>
              <h3 className="font-semibold text-slate-800">Indexed Docs</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-4 mb-1">{policies.length}</p>
            <p className="text-sm text-slate-500">Active RAG documents</p>
          </div>
          <div className="mt-6 flex gap-6">
            <Link href="/admin/vector-db" className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-700">
              Manage docs &amp; Upload
            </Link>
          </div>
        </div>
      </div>

      {/* Note */}
      <div className="rounded-xl border border-indigo-100 p-5 mt-8" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)' }}>
        <p className="text-sm text-indigo-800 font-medium">
          💡 <strong>Note:</strong> This admin panel manages only the AI infrastructure — policy documents for RAG, vector embeddings, and system health monitoring. The e-commerce product data comes from the store backend.
        </p>
      </div>
    </div>
  );
}

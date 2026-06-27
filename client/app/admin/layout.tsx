'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, FileText, Upload, Activity, LogOut, ShieldCheck, Settings, Loader2, Ticket } from 'lucide-react';
import ChatWidget from '@/components/ChatWidget';
import { useAuth } from '@/lib/auth-context';
import { useAdminSocketStore } from '@/lib/admin-socket-store';

const navigation = [
  { name: 'Overview', href: '/admin', icon: LayoutDashboard },
  { name: 'Support Tickets', href: '/admin/tickets', icon: Ticket },
  { name: 'Vector DB', href: '/admin/vector-db', icon: Upload },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const { initSocket, disconnectSocket } = useAdminSocketStore();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'ADMIN') {
        router.push('/store');
      } else {
        initSocket();
      }
    }
  }, [loading, user, router, initSocket]);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    disconnectSocket();
    await logout();
    router.push('/login');
  };

  const getInitials = (name: string) => {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  if (loading || !user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-200 bg-white flex flex-col relative z-20">
        <div className="h-16 flex items-center px-6 border-b border-slate-200 gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight text-slate-900 block leading-none">AI Admin</span>
            <span className="text-[10px] text-slate-400 font-medium">Management Panel</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                  } text-sm`}
              >
                <Icon className="w-4 h-4" strokeWidth={2} />
                {item.name}
              </Link>
            );
          })}
        </div>

        <div className="p-4 space-y-2 border-t border-slate-200">
          <Link
            href="/store"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-indigo-600 hover:bg-indigo-50 font-medium transition-colors text-sm"
          >
            ← Back to Store
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-600 hover:text-rose-600 hover:bg-rose-50 font-medium transition-colors text-sm text-left cursor-pointer"
          >
            <LogOut className="w-4 h-4" strokeWidth={2} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative">
        <header className="h-16 flex items-center justify-between px-8 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">AI Infrastructure Panel</h2>
            <p className="text-[11px] text-slate-400">Manage policies, vector database &amp; monitor system</p>
          </div>
          <div className="flex items-center gap-3">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            ) : user ? (
              <>
                <span className="text-xs text-slate-500 font-medium">{user.fullName}</span>
                <div
                  className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-xs font-bold text-white"
                  title={user.fullName}
                >
                  {getInitials(user.fullName)}
                </div>
              </>
            ) : (
              <>
                <span className="text-xs text-slate-500 font-medium">Guest</span>
                <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-xs font-bold text-white">
                  G
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { User as UserIcon, Mail, Calendar, ShieldCheck, HelpCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 flex justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const getInitials = (name: string) => {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">View your account details and settings.</p>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-8 flex items-start gap-3">
        <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-blue-900">Need to update your details?</h3>
          <p className="text-sm text-blue-700 mt-1">
            For security reasons, profile modifications are currently restricted. If you need to change your email or personal information, please open a support ticket or ask our AI assistant for help.
          </p>
        </div>
      </div>

      <div className="premium-card p-8">
        <div className="flex flex-col md:flex-row items-center gap-8 mb-8 pb-8 border-b border-slate-100">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {getInitials(user.fullName)}
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold text-slate-900">{user.fullName}</h2>
            <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
              <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-md">
                Customer
              </span>
              {user.role === 'ADMIN' && (
                <span className="flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-md">
                  <ShieldCheck className="w-3.5 h-3.5" /> Administrator
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <UserIcon className="w-3.5 h-3.5" /> Full Name
            </label>
            <div className="text-sm font-medium text-slate-900 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
              {user.fullName}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-3.5 h-3.5" /> Email Address
            </label>
            <div className="text-sm font-medium text-slate-900 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
              {user.email}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" /> Member Since
            </label>
            <div className="text-sm font-medium text-slate-900 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
              {new Date(user.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

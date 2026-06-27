'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import {
  User,
  ArrowLeft,
  Shield,
  Mail,
  Calendar,
  BadgeCheck,
  HelpCircle
} from 'lucide-react';

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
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
    <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/store"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to store
      </Link>

      <h1 className="text-2xl font-bold text-[#0F172A] mb-2">My Profile</h1>
      <p className="text-sm text-slate-500 mb-6">View your account details and settings.</p>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-start gap-3">
        <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-blue-900">Need to update your details?</h3>
          <p className="text-sm text-blue-700 mt-1">
            For security reasons, profile modifications are currently restricted. If you need to change your email or personal information, please open a support ticket or ask our AI assistant for help.
          </p>
        </div>
      </div>

      <div className="premium-card p-8 text-center">
        {/* Avatar */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center mx-auto mb-4 text-white text-3xl font-bold shadow-lg">
          {getInitials(user.fullName)}
        </div>

        <h2 className="text-xl font-bold text-[#0F172A] mb-1">
          {user.fullName}
        </h2>

        <div className="flex items-center justify-center gap-2 mb-6">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
              user.role === 'ADMIN'
                ? 'bg-violet-100 text-violet-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {user.role === 'ADMIN' ? (
              <Shield className="w-3 h-3" />
            ) : (
              <BadgeCheck className="w-3 h-3" />
            )}
            {user.role}
          </span>
        </div>

        <div className="space-y-4 text-left">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
            <Mail className="w-4.5 h-4.5 text-indigo-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-slate-400">Email</p>
              <p className="text-sm font-medium text-[#0F172A]">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
            <Calendar className="w-4.5 h-4.5 text-indigo-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-slate-400">Member Since</p>
              <p className="text-sm font-medium text-[#0F172A]">
                {new Date(user.createdAt).toLocaleDateString('en-US', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
            <Shield className="w-4.5 h-4.5 text-indigo-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-slate-400">User ID</p>
              <p className="text-sm font-mono text-[#0F172A]">
                {user.id.slice(-12)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

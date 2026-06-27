'use client';

import React, { useState } from 'react';
import { ArrowRight, KeyRound, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

const demoUsers = [
  { email: 'liam.neeson@example.com', password: '123456', role: 'ADMIN' },
  { email: 'emma.watson@example.com', password: '123456', role: 'ADMIN' },
  { email: 'sophia.loren@example.com', password: '123456', role: 'USER' },
  { email: 'alex.rivera@example.com', password: '123456', role: 'USER' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      router.push('/store');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAutofill = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      {/* Ambient Blurs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-indigo-200/30 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] bg-violet-200/20 rounded-full blur-[80px] pointer-events-none" />

      <div className="w-full max-w-[440px] relative z-10 space-y-5">

        {/* Login Card */}
        <div className="premium-card p-8" style={{ boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.08)' }}>
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome to the Store</h1>
            <p className="text-sm text-slate-500 mt-1.5">
              Sign in to access the e-commerce admin dashboard
            </p>
          </div>

          {/* Demo Credentials */}
          <div className="mb-6 rounded-xl overflow-hidden border border-indigo-100" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)' }}>
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-indigo-100/80">
              <KeyRound className="w-3.5 h-3.5 text-indigo-500" />
              <span className="text-xs font-semibold text-indigo-700">Demo accounts (click to fill)</span>
            </div>
            <div className="divide-y divide-indigo-50">
              {demoUsers.map((user) => (
                <button
                  type="button"
                  key={user.email}
                  onClick={() => handleAutofill(user.email, user.password)}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-slate-700">{user.email}</span>
                    {user.role === 'ADMIN' && (
                      <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Admin</span>
                    )}
                  </div>
                  <code className="text-[12px] text-indigo-600 bg-white px-2 py-0.5 rounded-md border border-indigo-100 font-mono">{user.password}</code>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                className="input-premium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                className="input-premium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <button
              type="submit"
              className="btn-primary w-full mt-2 cursor-pointer flex items-center justify-center gap-2"
              style={{ padding: '12px 20px', fontSize: '15px' }}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Links */}
        <div className="flex justify-between px-2">
          <Link href="/" className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

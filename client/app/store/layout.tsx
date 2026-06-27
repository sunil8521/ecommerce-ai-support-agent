'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import ChatWidget from '@/components/ChatWidget';
import {
  Bot,
  ShoppingBag,
  Package,
  Ticket,
  User as UserIcon,
  LogOut,
  Search,
  ChevronDown,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateCart = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartCount(cart.reduce((sum: number, item: any) => sum + item.qty, 0));
      } catch {
        setCartCount(0);
      }
    };
    updateCart();
    window.addEventListener('cart-updated', updateCart);
    return () => window.removeEventListener('cart-updated', updateCart);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Announcement bar */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs sm:text-sm py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Free Shipping Over ₹5,000 | 24/7 AI Support Available</span>
        </div>
      </div>

      {/* Sticky header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/store" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <Bot className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="font-bold text-[#0F172A] text-lg">Nexora</span>
            </Link>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {/* Search (visual) */}
              <div className="hidden sm:flex items-center bg-slate-100 rounded-lg px-3 py-1.5">
                <Search className="w-4 h-4 text-slate-400 mr-2" />
                <span className="text-sm text-slate-400">Search...</span>
              </div>

              {/* Cart */}
              <Link
                href="/store/checkout"
                className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <ShoppingBag className="w-5 h-5 text-slate-600" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Menu / Login */}
              <div className="relative flex items-center">
                {loading ? (
                   <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse ml-2" />
                ) : user ? (
                  <>
                    <button
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="flex items-center gap-2 p-1.5 pr-3 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center">
                        <UserIcon className="w-3.5 h-3.5 text-indigo-600" />
                      </div>
                      <span className="hidden sm:block text-sm font-medium text-[#0F172A]">
                        {user.fullName.split(' ')[0]}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>

                    <AnimatePresence>
                      {isDropdownOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setIsDropdownOpen(false)}
                          />
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg shadow-slate-200/50 z-50 py-1.5"
                          >
                            <div className="px-3 py-2 border-b border-slate-100 mb-1">
                              <p className="text-sm font-semibold text-[#0F172A]">
                                {user.fullName}
                              </p>
                              <p className="text-xs text-slate-500">{user.email}</p>
                            </div>
                            <Link
                              href="/store/profile"
                              onClick={() => setIsDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
                            >
                              <UserIcon className="w-4 h-4" />
                              Profile
                            </Link>
                            <Link
                              href="/store/orders"
                              onClick={() => setIsDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
                            >
                              <Package className="w-4 h-4" />
                              Orders
                            </Link>
                            <Link
                              href="/store/tickets"
                              onClick={() => setIsDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
                            >
                              <Ticket className="w-4 h-4" />
                              Tickets
                            </Link>
                            {user.role === 'ADMIN' && (
                              <Link
                                href="/admin"
                                onClick={() => setIsDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 text-sm text-violet-600 hover:bg-violet-50 transition-colors"
                              >
                                <Shield className="w-4 h-4" />
                                Admin Dashboard
                              </Link>
                            )}
                            <button
                              onClick={() => {
                                setIsDropdownOpen(false);
                                handleLogout();
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <LogOut className="w-4 h-4" />
                              Logout
                            </button>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="ml-2 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors text-xs font-semibold"
                  >
                    Sign In
                  </Link>
                )}
              </div>

            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-[#0F172A] text-sm">
                Nexora Store
              </span>
            </div>
            <p className="text-slate-500 text-sm">
              AI-powered customer support demo
            </p>
          </div>
        </div>
      </footer>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
}

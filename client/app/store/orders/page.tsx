'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Clock, CheckCircle, XCircle, ChevronRight, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    name: string;
    image: string;
    slug: string;
  };
}

interface Order {
  id: string;
  totalPrice: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
  payments: {
    status: string;
  }[];
}

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [fetching, setFetching] = useState(true);
  const [orderToCancel, setOrderToCancel] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/me');
      const data = await res.json();
      if (data.success && data.user) {
        setOrders(data.user.orders);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const confirmCancellation = async () => {
    if (!orderToCancel) return;
    setIsCancelling(true);
    try {
      const res = await fetch(`/api/orders/${orderToCancel}/cancel`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        fetchOrders();
        setOrderToCancel(null);
      } else {
        alert(data.message || 'Failed to cancel order');
      }
    } catch (err) {
      alert('An error occurred while cancelling.');
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading || fetching) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <p className="text-slate-500">Loading your orders...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <p className="text-slate-500">Please sign in to view your orders.</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-6">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900">No Orders Yet</h1>
          <p className="text-sm text-slate-500">You haven't placed any orders yet.</p>
        </div>
        <div className="pt-2">
          <Link href="/store" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'CANCELLED':
        return <XCircle className="w-4 h-4 text-rose-500" />;
      case 'SHIPPED':
        return <Package className="w-4 h-4 text-indigo-500" />;
      default:
        return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CANCELLED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'SHIPPED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">My Orders</h1>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="premium-card overflow-hidden">
            {/* Order Header */}
            <div className="bg-slate-50 border-b border-slate-100 p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                <div>
                  <p className="text-slate-500 font-medium text-xs mb-0.5">ORDER PLACED</p>
                  <p className="font-semibold text-slate-900">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 font-medium text-xs mb-0.5">TOTAL</p>
                  <p className="font-semibold text-slate-900">₹{order.totalPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-medium text-xs mb-0.5">ORDER ID</p>
                  <p className="font-mono text-[10px] sm:text-xs text-slate-500">{order.id}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-medium text-xs mb-0.5">PAYMENT METHOD</p>
                  <p className="font-medium text-slate-900">
                    {order.payments && order.payments.length > 0 ? 'Prepaid (Razorpay)' : 'Cash on Delivery'}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                  <button 
                    onClick={() => setOrderToCancel(order.id)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                  >
                    Cancel Order
                  </button>
                )}
                {order.status === 'CANCELLED' && order.payments && order.payments.length > 0 && (
                  <>
                    {order.payments.some(p => p.status === 'REFUNDED') ? (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" /> Refund Processed
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-1 rounded-full">
                        <Clock className="w-3 h-3" /> Refund Processing
                      </div>
                    )}
                  </>
                )}
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold w-fit ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  {order.status}
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="p-4 sm:p-6 space-y-4">
              {order.items.map((item) => {
                const isUrl = item.product.image.startsWith('http');
                return (
                  <Link href={`/store/${item.product.slug}`} key={item.id} className="group flex items-center gap-5 hover:bg-slate-50 p-2 rounded-xl transition-colors">
                    {/* Image */}
                    <div className="w-20 h-20 rounded-xl bg-white border border-slate-100 flex items-center justify-center relative overflow-hidden shrink-0">
                      {isUrl ? (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl">{item.product.image || '📦'}</span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                        {item.product.name}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        Qty: {item.quantity} × ₹{item.price.toLocaleString()}
                      </p>
                    </div>

                    <div className="shrink-0 text-slate-400 group-hover:text-indigo-600 transition-colors hidden sm:block">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Cancel Order Modal */}
      {orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                <XCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Cancel Order</h3>
              <p className="text-slate-500 text-sm">
                Are you sure you want to cancel this order? 
                {orders.find(o => o.id === orderToCancel)?.payments?.length ? ' Since you prepaid via Razorpay, a refund will be automatically initiated to your original payment method.' : ' This action cannot be undone.'}
              </p>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3 justify-end">
              <button 
                onClick={() => setOrderToCancel(null)}
                disabled={isCancelling}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Keep Order
              </button>
              <button 
                onClick={confirmCancellation}
                disabled={isCancelling}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isCancelling ? 'Cancelling...' : 'Yes, Cancel it'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

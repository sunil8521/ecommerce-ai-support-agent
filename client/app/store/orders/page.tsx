'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Clock, CheckCircle2, Truck, Home, XCircle, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    name: string;
    image: string;
    slug?: string;
  };
}

interface Order {
  id: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  items: OrderItem[];
  payments?: {
    status: string;
  }[];
}

const statusConfig = {
  PENDING: { label: 'Pending', color: 'badge-warning', icon: Clock },
  CONFIRMED: { label: 'Confirmed', color: 'badge-info', icon: CheckCircle2 },
  SHIPPED: { label: 'Shipped', color: 'badge-info', icon: Truck },
  DELIVERED: { label: 'Delivered', color: 'badge-success', icon: Home },
  CANCELLED: { label: 'Cancelled', color: 'badge-danger', icon: XCircle },
};

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [fetching, setFetching] = useState(true);
  const [orderToCancel, setOrderToCancel] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      fetchOrders();
    } else if (!authLoading && !user) {
      setFetching(false);
    }
  }, [user, authLoading]);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/me');
      const data = await res.json();
      if (data.success && data.user) {
        // Map the backend totalAmount to totalPrice to handle both schemas
        const normalizedOrders = (data.user.orders || []).map((o: any) => ({
          ...o,
          totalPrice: o.totalAmount || o.totalPrice || 0
        }));
        setOrders(normalizedOrders);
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

  if (authLoading || fetching) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="text-slate-500 mb-4">Please sign in to view your orders.</p>
        <Link href="/login" className="btn-primary inline-flex">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/store"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to store
      </Link>

      <h1 className="text-2xl font-bold text-[#0F172A] mb-6 flex items-center gap-2">
        <Package className="w-6 h-6 text-indigo-600" />
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-1">
            No orders yet
          </h3>
          <p className="text-slate-400 text-sm mb-4">
            Your order history will appear here.
          </p>
          <Link href="/store" className="btn-primary text-sm">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const config = statusConfig[order.status] || statusConfig['PENDING'];
            const StatusIcon = config.icon;
            
            return (
              <div
                key={order.id}
                className="premium-card p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-0.5">
                      Order #{order.id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-sm text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                    {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                      <button 
                        onClick={() => setOrderToCancel(order.id)}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer mr-2"
                      >
                        Cancel Order
                      </button>
                    )}
                    <span className={config.color}>
                      <StatusIcon className="w-3 h-3" />
                      {config.label}
                    </span>
                    <span className="font-bold text-[#0F172A]">
                      ₹{order.totalPrice?.toLocaleString('en-IN') || '0'}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 py-2 border-t border-slate-50"
                    >
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                        {item.product?.image &&
                        item.product.image.startsWith('http') ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <ShoppingBag className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#0F172A] truncate">
                          {item.product?.name || 'Product'}
                        </p>
                        <p className="text-xs text-slate-400">
                          ₹{item.price?.toLocaleString('en-IN') || '0'} ×{' '}
                          {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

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

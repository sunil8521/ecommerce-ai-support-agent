'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Minus, Plus, Trash2, ArrowLeft, ShieldCheck, ShoppingBag, CheckCircle, MapPin } from 'lucide-react';
import Script from 'next/script';

interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  image: string;
}

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderedItems, setOrderedItems] = useState<any[]>([]);
  const [mockOrderNum, setMockOrderNum] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Shipping address state
  const [shippingInfo, setShippingInfo] = useState({
    addressLine: '',
    state: '',
    country: 'India',
    pincode: ''
  });

  // Load cart from localStorage
  useEffect(() => {
    const loadCart = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(cart);
      } catch (error) {
        console.error("Failed to parse cart from localStorage:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  const updateLocalStorage = (newCart: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cart-updated'));
  };

  const handleQtyChange = (id: string, delta: number) => {
    const updated = cartItems.map((item) => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return { ...item, qty: newQty < 1 ? 1 : newQty };
      }
      return item;
    });
    setCartItems(updated);
    updateLocalStorage(updated);
  };

  const handleRemove = (id: string) => {
    const filtered = cartItems.filter((item) => item.id !== id);
    setCartItems(filtered);
    updateLocalStorage(filtered);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 2000 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;

  const handlePayment = async () => {
    if (cartItems.length === 0) return;
    setIsProcessing(true);
    setPaymentError('');

    try {
      // 1. Create Order on Backend
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total })
      });
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to create order');
      }

      // 2. Initialize Razorpay
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_T5qT5Wea5n3h1Y',
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'NovaBuy Ecommerce',
        description: 'Store Purchase',
        order_id: data.order.id,
        handler: async function (response: any) {
          try {
            // 3. Verify Payment
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amount: total,
                cartItems,
                shippingInfo
              })
            });

            const verifyData = await verifyRes.json();

            if (verifyData.success) {
              setMockOrderNum(verifyData.orderId);
              setOrderedItems([...cartItems]);
              setCartItems([]);
              updateLocalStorage([]);
              setOrderPlaced(true);
            } else {
              setPaymentError('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            setPaymentError('Payment verification error.');
          }
        },
        prefill: {
          name: 'Customer',
          email: 'customer@example.com',
          contact: '9999999999'
        },
        theme: {
          color: '#4f46e5' // primary indigo
        },
        config: {
          display: {
            blocks: {
              upi_and_card: {
                name: 'Pay using UPI or Card',
                instruments: [
                  { 
                    method: 'upi',
                    flows: ['qr', 'collect'] 
                  },
                  { method: 'card' }
                ]
              }
            },
            sequence: ['block.upi_and_card'],
            preferences: {
              show_default_blocks: false
            }
          }
        }
      };

      const paymentObject = new (window as any).Razorpay(options);

      paymentObject.on('payment.failed', function (response: any) {
        setPaymentError('Payment failed: ' + response.error.description);
      });

      paymentObject.open();

    } catch (err: any) {
      setPaymentError(err.message || 'An error occurred during checkout');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <p className="text-slate-500 text-sm">Loading your cart...</p>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border border-emerald-100 text-emerald-600">
            <CheckCircle className="w-10 h-10 animate-bounce" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Payment Successful!</h1>
            <p className="text-slate-500 mt-2">
              Thank you for your purchase. Your order has been placed securely.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-slate-50 p-4 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
             <div>
               <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Order ID</p>
               <p className="font-mono text-slate-900 font-medium">{mockOrderNum}</p>
             </div>
             <div>
               <Link href="/store/orders" className="btn-primary py-2 px-4 text-sm whitespace-nowrap">
                 View in My Orders
               </Link>
             </div>
          </div>
          
          <div className="p-4 sm:p-6 divide-y divide-slate-100">
            {orderedItems.map(item => {
               const isUrl = item.image.startsWith('http://') || item.image.startsWith('https://');
               return (
                 <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center overflow-hidden shrink-0 border border-slate-100">
                      {isUrl ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <span className="text-2xl">{item.image}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 line-clamp-1">{item.name}</h4>
                      <p className="text-sm text-slate-500 mt-0.5">Qty: {item.qty}</p>
                    </div>
                    <div className="text-right font-bold text-slate-900">
                      ₹{(item.price * item.qty).toLocaleString()}
                    </div>
                 </div>
               )
            })}
          </div>
        </div>
        
        <div className="text-center pt-4">
          <Link href="/store" className="text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-6">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900">Your cart is empty</h1>
          <p className="text-sm text-slate-500">Add some products to your cart before checking out.</p>
        </div>
        <div className="pt-2">
          <Link href="/store" className="btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Load Razorpay SDK */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      {/* Back */}
      <Link href="/store" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" /> Continue Shopping
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-8">Shopping Cart</h1>

      {paymentError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
          {paymentError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const isUrl = item.image.startsWith('http://') || item.image.startsWith('https://');

            return (
              <div key={item.id} className="premium-card p-5 flex items-center gap-5">
                {/* Image */}
                <div className="w-20 h-20 rounded-xl bg-slate-50 flex items-center justify-center relative overflow-hidden shrink-0">
                  {isUrl ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl">{item.image || '📦'}</span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-lg font-bold text-slate-900 mt-1">₹{item.price.toLocaleString()}</p>
                </div>

                {/* Quantity */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleQtyChange(item.id, -1)}
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-slate-900">{item.qty}</span>
                  <button
                    onClick={() => handleQtyChange(item.id, 1)}
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* Total */}
                <div className="text-right shrink-0 w-24">
                  <p className="text-sm font-bold text-slate-900">₹{(item.price * item.qty).toLocaleString()}</p>
                </div>

                {/* Remove */}
                <button
                  onClick={() => handleRemove(item.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}

          {/* Shipping Info Card */}
          <div className="premium-card p-5 mt-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Shipping Address</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Street Address</label>
                <input
                  type="text"
                  value={shippingInfo.addressLine}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, addressLine: e.target.value })}
                  placeholder="123 Tech Park, Phase 1"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">State</label>
                  <input
                    type="text"
                    value={shippingInfo.state}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                    placeholder="Karnataka"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Pincode</label>
                  <input
                    type="text"
                    value={shippingInfo.pincode}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, pincode: e.target.value })}
                    placeholder="560001"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="premium-card p-6 space-y-5 sticky top-24">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cartItems.reduce((s, i) => s + i.qty, 0)} items)</span>
                <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className={`font-semibold ${shipping === 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex justify-between">
                <span className="font-bold text-slate-900">Total</span>
                <span className="text-xl font-bold text-slate-900">₹{total.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={handlePayment}
              disabled={isProcessing || !shippingInfo.addressLine || !shippingInfo.state || !shippingInfo.pincode}
              className="btn-primary w-full cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              style={{ padding: '14px 24px', fontSize: '15px' }}
            >
              {isProcessing ? 'Processing...' : 'Pay with Razorpay'}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 pt-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Secure checkout by Razorpay</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

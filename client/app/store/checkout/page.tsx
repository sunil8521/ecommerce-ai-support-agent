'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Minus, Plus, Trash2, ArrowLeft, CreditCard, MapPin, AlertCircle, CheckCircle2, ShoppingBag } from 'lucide-react';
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
    if (!shippingInfo.addressLine || !shippingInfo.state || !shippingInfo.country || !shippingInfo.pincode) {
      setPaymentError('Please fill in all address fields');
      return;
    }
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
        name: 'Nexora Store',
        description: 'Order Payment',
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
          color: '#4F46E5' // primary indigo
        },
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
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A] mb-2">
          Payment Successful!
        </h1>
        <p className="text-slate-500 mb-2">
          Your order #{mockOrderNum} has been placed. You can view it in your orders page.
        </p>
        <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm mb-8 mt-6">
          <div className="p-4 divide-y divide-slate-100">
            {orderedItems.map(item => {
               const isUrl = item.image.startsWith('http://') || item.image.startsWith('https://');
               return (
                 <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
                    <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden shrink-0 border border-slate-100">
                      {isUrl ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <ShoppingBag className="w-5 h-5 text-slate-400" />}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <h4 className="font-semibold text-slate-900 text-sm line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Qty: {item.qty}</p>
                    </div>
                 </div>
               )
            })}
          </div>
        </div>
        <Link href="/store/orders" className="btn-primary inline-flex">
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Load Razorpay SDK */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <Link
        href="/store"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to store
      </Link>

      <h1 className="text-2xl font-bold text-[#0F172A] mb-6">Checkout</h1>

      {paymentError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-6">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {paymentError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cart items */}
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-indigo-600" />
            Cart Items ({cartItems.reduce((s, i) => s + i.qty, 0)})
          </h2>

          {cartItems.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Your cart is empty</p>
              <Link
                href="/store"
                className="text-indigo-600 text-sm font-medium mt-2 inline-block hover:underline"
              >
                Continue shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map((item) => {
                const isUrl = item.image.startsWith('http://') || item.image.startsWith('https://');
                return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-100"
                >
                  <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center flex-shrink-0">
                    {isUrl ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <ShoppingBag className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#0F172A] text-sm truncate">
                      {item.name}
                    </p>
                    <p className="text-sm text-slate-500">
                      ₹{item.price.toLocaleString('en-IN')}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                       <button onClick={() => handleQtyChange(item.id, -1)} className="w-5 h-5 rounded border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
                         <Minus className="w-3 h-3" />
                       </button>
                       <span className="text-xs font-semibold">{item.qty}</span>
                       <button onClick={() => handleQtyChange(item.id, 1)} className="w-5 h-5 rounded border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
                         <Plus className="w-3 h-3" />
                       </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="font-semibold text-[#0F172A]">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )})}

              {/* Total Summary */}
              <div className="pt-4 space-y-2 border-t border-slate-200">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#0F172A]">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Shipping</span>
                  <span className={`font-medium ${shipping === 0 ? 'text-emerald-600' : 'text-[#0F172A]'}`}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-semibold text-[#0F172A]">Total</span>
                  <span className="text-xl font-bold text-[#0F172A]">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Address form */}
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-indigo-600" />
            Shipping Address
          </h2>

          <div className="premium-card p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Address Line
              </label>
              <input
                type="text"
                value={shippingInfo.addressLine}
                onChange={(e) => setShippingInfo({...shippingInfo, addressLine: e.target.value})}
                placeholder="123 Main Street, Apt 4B"
                className="input-premium"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  value={shippingInfo.state}
                  onChange={(e) => setShippingInfo({...shippingInfo, state: e.target.value})}
                  placeholder="Maharashtra"
                  className="input-premium"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Country
                </label>
                <input
                  type="text"
                  value={shippingInfo.country}
                  onChange={(e) => setShippingInfo({...shippingInfo, country: e.target.value})}
                  placeholder="India"
                  className="input-premium"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Pincode
              </label>
              <input
                type="text"
                value={shippingInfo.pincode}
                onChange={(e) => setShippingInfo({...shippingInfo, pincode: e.target.value})}
                placeholder="400001"
                className="input-premium"
              />
            </div>

            <button
              onClick={handlePayment}
              disabled={isProcessing || cartItems.length === 0}
              className="w-full btn-primary py-4 justify-center disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isProcessing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  Pay ₹{total.toLocaleString('en-IN')}
                </>
              )}
            </button>

            <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1 mt-3">
              <AlertCircle className="w-3 h-3" />
              Secure payment via Razorpay
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

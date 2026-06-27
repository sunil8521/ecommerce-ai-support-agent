'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Check, Loader2 } from 'lucide-react';

interface CartActionsProps {
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
  };
}

export default function CartActions({ product }: CartActionsProps) {
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);

  const addToCart = (quantity = 1) => {
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItemIndex = existingCart.findIndex((item: any) => item.id === product.id);

    if (existingItemIndex > -1) {
      existingCart[existingItemIndex].qty += quantity;
    } else {
      existingCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: quantity
      });
    }

    localStorage.setItem('cart', JSON.stringify(existingCart));
    window.dispatchEvent(new Event('cart-updated'));
  };

  const handleAddToCart = () => {
    setAdding(true);
    setTimeout(() => {
      addToCart(1);
      setAdding(false);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }, 400);
  };

  const handleBuyNow = () => {
    addToCart(1);
    router.push('/store/checkout');
  };

  return (
    <div className="flex gap-4 pt-4 w-full">
      <button
        onClick={handleAddToCart}
        disabled={adding}
        className={`btn-primary flex-1 cursor-pointer flex items-center justify-center gap-2 transition-all ${
          added ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'
        }`}
        style={{ padding: '14px 24px', fontSize: '15px' }}
      >
        {adding ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" /> Adding...
          </>
        ) : added ? (
          <>
            <Check className="w-5 h-5" /> Added to Cart!
          </>
        ) : (
          <>
            <ShoppingCart className="w-5 h-5" /> Add to Cart
          </>
        )}
      </button>
      
      <button
        onClick={handleBuyNow}
        className="btn-secondary flex-1 cursor-pointer flex items-center justify-center gap-2 hover:bg-slate-50 border border-slate-200"
        style={{ padding: '14px 24px', fontSize: '15px' }}
      >
        Buy Now
      </button>
    </div>
  );
}

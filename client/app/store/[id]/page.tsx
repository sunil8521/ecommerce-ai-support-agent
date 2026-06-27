import React from 'react';
import Link from 'next/link';
import { Star, ShoppingCart, Truck, Shield, RotateCcw, ArrowLeft } from 'lucide-react';
import { getProductBySlug } from '@/lib/api';
import CartActions from '@/components/CartActions';

export const dynamic = 'force-dynamic';

// Helper to determine detailed mock descriptions and specs deterministically for UI
function getProductDetails(name: string) {
  const lowercaseName = name.toLowerCase();
  
  if (lowercaseName.includes('headphones')) {
    return {
      description: "Experience premium sound quality with active noise cancellation. Features 30-hour battery life, comfortable over-ear design, and Bluetooth 5.2 connectivity.",
      specs: ['Active Noise Cancellation', '30hr Battery Life', 'Bluetooth 5.2', 'Foldable Design', 'Built-in Microphone'],
      category: 'Electronics'
    };
  }
  if (lowercaseName.includes('earbuds')) {
    return {
      description: "High-fidelity sound meets noise cancellation. Waterproof design, compact charging case, and quick charge capability makes them ideal for workout and travel.",
      specs: ['Active Noise Cancellation', 'IPX7 Waterproof', '24hr Total Playtime', 'Touch Controls', 'Type-C Quick Charge'],
      category: 'Electronics'
    };
  }
  if (lowercaseName.includes('speaker')) {
    return {
      description: "Ultra-portable Bluetooth speaker with rich bass and crystal clear 360° sound. Long-lasting battery and rugged, waterproof build for any adventure.",
      specs: ['360° Surround Sound', 'IPX7 Waterproof', '12hr Battery Life', 'Built-in Microphone', 'Bluetooth 5.0'],
      category: 'Electronics'
    };
  }
  if (lowercaseName.includes('monitor')) {
    return {
      description: "Immersive curved monitor featuring ultra-wide view, brilliant color reproduction, and high refresh rate for professional design and fluid gaming.",
      specs: ['Ultra-Wide Aspect Ratio', 'Curved Panel (1500R)', '144Hz Refresh Rate', 'HDR10 Support', 'Dual HDMI & DisplayPort'],
      category: 'Electronics'
    };
  }
  if (lowercaseName.includes('keyboard')) {
    return {
      description: "Mechanical gaming keyboard with hot-swappable tactile switches, full per-key RGB customization, and premium double-shot PBT keycaps.",
      specs: ['Tactile Brown Switches', 'Hot-Swappable Keys', 'Per-Key RGB Lighting', 'Double-Shot PBT Keycaps', 'USB-C Detachable Cable'],
      category: 'Electronics'
    };
  }
  if (lowercaseName.includes('watch')) {
    return {
      description: "Sleek and minimalist analog watch designed for the modern lifestyle. Precision quartz movement, genuine leather strap, and water resistance.",
      specs: ['Japanese Quartz Movement', 'Genuine Leather Strap', '40mm Stainless Case', '3 ATM Water Resistant', 'Hardened Mineral Crystal'],
      category: 'Fashion & Accessories'
    };
  }
  if (lowercaseName.includes('sleeve')) {
    return {
      description: "Handcrafted genuine leather laptop sleeve. Padded interior to protect your device from scratches and bumps while maintaining a slim profile.",
      specs: ['Genuine Full-Grain Leather', 'Padded Microfiber Lining', 'Slim Slip-in Design', 'Scratch Resistant', 'Fits Up to 14" Laptops'],
      category: 'Fashion & Accessories'
    };
  }
  
  return {
    description: `The premium quality ${name} designed to deliver excellent performance, durable design, and smart features. Built using state-of-the-art materials.`,
    specs: ['Premium Build Quality', 'Ergonomic Design', 'High Durability', 'Easy to Use', '1-Year Warranty'],
    category: 'Sports & Fitness'
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: slug } = await params;
  let product = null;

  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    console.error(`Failed to load product with slug: ${slug}`, error);
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Product Not Found</h1>
        <p className="text-sm text-slate-400 mb-6">We couldn&apos;t load the requested product from the database.</p>
        <Link href="/store" className="btn-primary" style={{ display: 'inline-flex' }}>
          <ArrowLeft className="w-4 h-4" /> Back to Store
        </Link>
      </div>
    );
  }

  // Derive extra UI details deterministically
  const details = getProductDetails(product.name);
  const rating = (4.0 + (product.name.length % 9) * 0.1).toFixed(1);
  const reviews = 50 + (product.name.length * 13) % 950;
  
  const discount = product.oldPrice && product.oldPrice > product.newPrice
    ? `${Math.round(((product.oldPrice - product.newPrice) / product.oldPrice) * 100)}% off`
    : null;

  const isUrl = product.image.startsWith('http://') || product.image.startsWith('https://');

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-400 mb-8">
        <Link href="/store" className="hover:text-indigo-600 transition-colors">Store</Link>
        <span>/</span>
        <span className="text-slate-600">{details.category}</span>
        <span>/</span>
        <span className="text-slate-900 font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="premium-card aspect-square flex items-center justify-center bg-slate-50 relative overflow-hidden">
          {isUrl ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[120px]">{product.image || '📦'}</span>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <p className="text-sm font-medium text-indigo-600 mb-2">{details.category}</p>
            <h1 className="text-3xl font-bold text-slate-900 leading-tight">{product.name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 px-2 py-1 bg-green-600 rounded-lg text-sm text-white font-bold">
              {rating} <Star className="w-3 h-3 fill-white" />
            </div>
            <span className="text-sm text-slate-500">{reviews.toLocaleString()} ratings</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-slate-900">₹{product.newPrice.toLocaleString('en-IN')}</span>
            {product.oldPrice && (
              <span className="text-xl text-slate-400 line-through">₹{product.oldPrice.toLocaleString('en-IN')}</span>
            )}
            {discount && (
              <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg">{discount}</span>
            )}
          </div>

          <p className="text-slate-600 leading-relaxed">{details.description}</p>

          {/* Specs */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Specifications</h3>
            <div className="flex flex-wrap gap-2">
              {details.specs.map((spec) => (
                <span key={spec} className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg border border-slate-200">
                  {spec}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <CartActions product={{ id: product.id, name: product.name, price: product.newPrice, image: product.image }} />

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Truck className="w-4 h-4 text-indigo-500" />
              <span>Free Delivery</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <RotateCcw className="w-4 h-4 text-indigo-500" />
              <span>7-Day Returns</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Shield className="w-4 h-4 text-indigo-500" />
              <span>Secure Payment</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

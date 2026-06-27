import React from 'react';
import Link from 'next/link';
import { Star, ShoppingBag, Truck, Package, ShieldCheck, ArrowLeft } from 'lucide-react';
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

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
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
    ? Math.round(((product.oldPrice - product.newPrice) / product.oldPrice) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <Link
        href="/store"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to store
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 aspect-square flex items-center justify-center">
          {product.image && product.image.startsWith('http') ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center p-8">
              <ShoppingBag className="w-20 h-20 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-400 font-medium">{product.name}</p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-2">
            {details.category}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-3">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < 4
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200 fill-slate-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-slate-500">{rating} ({reviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-[#0F172A]">
              ₹{product.newPrice.toLocaleString('en-IN')}
            </span>
            {product.oldPrice && product.oldPrice > 0 && (
              <>
                <span className="text-lg text-slate-400 line-through">
                  ₹{product.oldPrice.toLocaleString('en-IN')}
                </span>
                {discount > 0 && (
                  <span className="badge-danger">-{discount}% OFF</span>
                )}
              </>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            {product.quantity > 0 ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm text-emerald-700 font-medium">
                  In Stock — {product.quantity} units available
                </span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-sm text-red-600 font-medium">
                  Out of Stock
                </span>
              </>
            )}
          </div>

          <p className="text-slate-600 leading-relaxed mb-6">{details.description}</p>
          
          <div className="space-y-3 mb-8">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Specifications</h3>
            <div className="flex flex-wrap gap-2">
              {details.specs.map((spec: string) => (
                <span key={spec} className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg border border-slate-200">
                  {spec}
                </span>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="space-y-3 mb-8 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Truck className="w-4.5 h-4.5 text-indigo-500" />
              Free shipping on orders over ₹5,000
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Package className="w-4.5 h-4.5 text-indigo-500" />
              Delivery in 3-5 business days
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <ShieldCheck className="w-4.5 h-4.5 text-indigo-500" />
              30-day return policy
            </div>
          </div>

          {/* Add to cart */}
          <CartActions product={{ id: product.id, name: product.name, price: product.newPrice, image: product.image }} />
        </div>
      </div>
    </div>
  );
}

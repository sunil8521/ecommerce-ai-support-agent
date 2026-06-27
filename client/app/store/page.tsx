import React from 'react';
import Link from 'next/link';
import { Star, ShoppingCart, ShoppingBag } from 'lucide-react';
import { getProducts, Product } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Store - NovaBuy',
};

// Helper to determine category based on name keywords
function getCategory(name: string) {
  const lowercaseName = name.toLowerCase();
  if (
    lowercaseName.includes('headphones') ||
    lowercaseName.includes('earbuds') ||
    lowercaseName.includes('speaker') ||
    lowercaseName.includes('monitor') ||
    lowercaseName.includes('keyboard')
  ) {
    return 'Electronics';
  }
  if (lowercaseName.includes('watch') || lowercaseName.includes('sleeve') || lowercaseName.includes('jacket') || lowercaseName.includes('shirt')) {
    return 'Fashion & Accessories';
  }
  return 'Sports & Fitness';
}

export default async function StorePage() {
  let dbProducts: Product[] = [];
  let errorMsg = '';

  try {
    dbProducts = await getProducts();
  } catch (err: any) {
    console.error("Error fetching products:", err);
    errorMsg = "Could not fetch products from backend. Please ensure the backend is running.";
  }

  // Map database fields to UI requirements
  const products = dbProducts.map((p) => {
    const category = getCategory(p.name);
    
    // Deterministic values for missing database fields
    const rating = (4.0 + (p.name.length % 9) * 0.1).toFixed(1);
    const reviews = 50 + (p.name.length * 13) % 950;
    
    const discount = p.oldPrice && p.oldPrice > p.newPrice
      ? `${Math.round(((p.oldPrice - p.newPrice) / p.oldPrice) * 100)}% off`
      : null;

    return {
      ...p,
      category,
      rating,
      reviews,
      discount,
    };
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Hero Banner */}
      <div className="rounded-3xl p-10 mb-12 relative overflow-hidden flex flex-col justify-center min-h-[320px] shadow-lg group" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #312e81 100%)' }}>
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-700" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-block py-1 px-3 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold tracking-wider uppercase mb-4 border border-indigo-500/30 backdrop-blur-sm">
            Next-Gen Shopping
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 leading-tight tracking-tight">
            Discover the Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-violet-300">Retail AI</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg mb-8 leading-relaxed max-w-xl font-light">
            Browse our curated collection of premium products and experience instant, personalized assistance from our intelligent LangGraph support agents.
          </p>
          <div className="flex items-center gap-4">
            <button className="bg-white text-slate-900 px-6 py-3 rounded-xl font-semibold hover:bg-slate-50 transition-colors shadow-md">
              Shop Now
            </button>
            <button className="bg-indigo-500/20 text-white border border-indigo-500/30 px-6 py-3 rounded-xl font-semibold hover:bg-indigo-500/30 transition-colors backdrop-blur-sm">
              View Offers
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 mb-6 text-sm text-rose-700">
          ⚠️ <strong>Connection Error:</strong> {errorMsg}
        </div>
      )}

      {/* Products Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Trending Now</h2>
          <p className="text-sm text-slate-500 mt-1.5 font-medium">Top picks for you • {products.length} items</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors hidden sm:block">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 3H3v18h18V3zM10 21V3M3 10h18"/></svg>
          </button>
          <select className="input-premium py-2 px-4 w-auto text-sm font-medium bg-white shadow-sm border-slate-200 cursor-pointer" style={{ width: 'auto' }}>
            <option>Sort: Popularity</option>
            <option>Newest Arrivals</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
            <option>Highest Rated</option>
          </select>
        </div>
      </div>

      {products.length === 0 && !errorMsg && (
        <div className="text-center py-12 premium-card">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 font-semibold">No products found in database</p>
          <p className="text-sm text-slate-400 mt-1">Run seed script (`pnpm prisma db seed` in backend) to populate database.</p>
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {products.map((product) => {
          const isUrl = product.image.startsWith('http://') || product.image.startsWith('https://');

          return (
            <Link
              key={product.id}
              href={`/store/${product.slug}`}
              className="premium-card premium-card-hover overflow-hidden group"
            >
              {/* Image Area */}
              <div className="aspect-square bg-slate-50 flex items-center justify-center relative overflow-hidden">
                {isUrl ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-6xl">{product.image || '📦'}</span>
                )}
                {product.discount && (
                  <span className="absolute top-3 left-3 px-2 py-1 bg-green-600 text-white text-[10px] font-bold rounded-lg z-10">
                    {product.discount}
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-4 space-y-2">
                <p className="text-[11px] font-medium text-indigo-600 uppercase tracking-wide">{product.category}</p>
                <h3 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors">
                  {product.name}
                </h3>

                {/* Rating */}
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5 px-1.5 py-0.5 bg-green-600 rounded text-[10px] text-white font-bold">
                    {product.rating} <Star className="w-2.5 h-2.5 fill-white" />
                  </div>
                  <span className="text-[11px] text-slate-400">({product.reviews.toLocaleString()})</span>
                </div>

                {/* Price */}
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-lg font-bold text-slate-900">₹{product.newPrice.toLocaleString('en-IN')}</span>
                  {product.oldPrice && (
                    <span className="text-sm text-slate-400 line-through">₹{product.oldPrice.toLocaleString('en-IN')}</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

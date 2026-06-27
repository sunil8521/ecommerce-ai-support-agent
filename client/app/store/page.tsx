import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Star } from 'lucide-react';
import { getProducts, Product } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Store - Nexora',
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
      ? Math.round(((p.oldPrice - p.newPrice) / p.oldPrice) * 100)
      : 0;

    return {
      ...p,
      category,
      rating,
      reviews,
      discount,
    };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Small hero banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-indigo-600 to-violet-600 mb-10">
        <div className="absolute inset-0 dot-grid opacity-20" />
        <div className="relative px-6 sm:px-10 py-10 sm:py-14">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            Welcome to Nexora Store
          </h1>
          <p className="text-indigo-100 text-sm sm:text-base max-w-lg">
            Browse our collection. Try asking the AI chat assistant for help with
            orders, returns, or product questions!
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 mb-6 text-sm text-rose-700">
          ⚠️ <strong>Connection Error:</strong> {errorMsg}
        </div>
      )}

      {/* Products grid */}
      {products.length === 0 && !errorMsg ? (
        <div className="text-center py-20">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-1">
            No products yet
          </h3>
          <p className="text-slate-400 text-sm">
            Products will appear here once added to the backend.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/store/${product.slug}`}
              className="premium-card-hover group overflow-hidden block"
            >
              {/* Image area */}
              <div className="relative aspect-square bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden">
                {product.image && product.image.startsWith('http') ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="text-center p-4">
                    <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <span className="text-xs text-slate-400">
                      {product.name}
                    </span>
                  </div>
                )}
                {product.discount > 0 && (
                  <span className="absolute top-2.5 left-2.5 badge-danger text-[10px]">
                    -{product.discount}%
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-3.5 sm:p-4">
                <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
                  {product.category}
                </span>
                <h3 className="font-semibold text-[#0F172A] text-sm mt-1 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                  {product.name}
                </h3>
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="flex items-center gap-0.5 px-1.5 py-0.5 bg-green-600 rounded text-[10px] text-white font-bold">
                    {product.rating} <Star className="w-2.5 h-2.5 fill-white" />
                  </div>
                  <span className="text-[10px] text-slate-400">({product.reviews.toLocaleString()})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0F172A]">
                    ₹{product.newPrice.toLocaleString('en-IN')}
                  </span>
                  {product.oldPrice && product.oldPrice > 0 && (
                    <span className="text-xs text-slate-400 line-through">
                      ₹{product.oldPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                {product.quantity <= 5 && product.quantity > 0 && (
                  <p className="text-[10px] text-amber-600 mt-1.5 font-medium">
                    Only {product.quantity} left in stock
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

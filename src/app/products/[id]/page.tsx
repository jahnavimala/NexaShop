'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ShoppingCart, Heart, ArrowLeft, Package, Shield, Zap, TrendingUp, Sparkles } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import RecommendationSection from '@/components/recommendations/RecommendationSection';
import { Product } from '@/types';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [userRating, setUserRating] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${params.id}`)
      .then(r => r.json())
      .then(json => { if (json.data) setProduct(json.data); })
      .finally(() => setLoading(false));

    // Track view interaction
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product_id: params.id, interaction_type: 'view' }),
      }).catch(() => {});
    }
  }, [params.id]);

  const addToCart = () => {
    if (!product) return;
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex((i: { product: { id: string } }) => i.product.id === product.id);
    if (idx >= 0) cart[idx].quantity += quantity;
    else cart.push({ product, quantity });
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));

    const token = localStorage.getItem('auth_token');
    if (token) {
      fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product_id: product.id, interaction_type: 'cart' }),
      }).catch(() => {});
    }

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  const submitRating = (r: number) => {
    if (ratingSubmitted) return;
    setUserRating(r);
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product_id: params.id, interaction_type: 'rating', rating: r }),
      }).catch(() => {});
    }
    setRatingSubmitted(true);
  };

  const discount = product?.original_price && product.original_price > product.price
    ? Math.round((1 - product.price / product.original_price) * 100) : 0;

  if (loading) {
    return (
      <main className="min-h-screen pt-16">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-12">
          <div className="rounded-2xl shimmer" style={{ aspectRatio: '1', height: '500px' }} />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => <div key={i} className="rounded-xl shimmer h-12" />)}
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen pt-16 flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>Product not found</h2>
          <Link href="/products" className="btn-primary px-6 py-3 rounded-xl inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Back to Products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-16">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-white/40 mb-8">
          <Link href="/products" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
            <ArrowLeft size={14} /> Products
          </Link>
          <span>/</span>
          <span className="text-white/60">{product.category}</span>
          <span>/</span>
          <span className="text-white/80 truncate max-w-[200px]">{product.name}</span>
        </div>

        {/* Main content */}
        <div className="grid md:grid-cols-2 gap-12 mb-16">
          {/* Image */}
          <div className="relative rounded-2xl overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-default)]" style={{ aspectRatio: '1' }}>
            <Image src={product.image_url} alt={product.name} fill className="object-cover" />
            {discount > 0 && (
              <div className="absolute top-4 left-4"><span className="badge-sale text-sm px-3 py-1">-{discount}% OFF</span></div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <span className="tag-pill">{product.subcategory}</span>
              <span className="tag-pill">{product.brand}</span>
            </div>

            <h1 className="text-3xl font-bold text-white mb-3 leading-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={16} className={s <= Math.round(product.rating) ? 'star-filled fill-current' : 'star-empty fill-current'} />
                ))}
              </div>
              <span className="text-white/60 text-sm font-medium">{product.rating}</span>
              <span className="text-white/30 text-sm">({product.review_count?.toLocaleString()} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-4xl font-extrabold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
                ${product.price.toFixed(2)}
              </span>
              {discount > 0 && (
                <span className="text-white/30 text-xl line-through">${product.original_price?.toFixed(2)}</span>
              )}
              {discount > 0 && (
                <span className="text-emerald-400 text-sm font-semibold">You save ${((product.original_price || 0) - product.price).toFixed(2)}</span>
              )}
            </div>

            <p className="text-white/60 leading-relaxed mb-6">{product.description}</p>

            {/* Features */}
            {product.features && Object.keys(product.features).length > 0 && (
              <div className="glass rounded-xl p-4 mb-6">
                <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Specifications</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(product.features).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-2 py-1">
                      <span className="text-white/40 text-xs capitalize">{key}:</span>
                      <span className="text-white/80 text-xs font-medium">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {product.tags.map(t => <span key={t} className="tag-pill">#{t}</span>)}
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex gap-3 mb-6">
              <div className="flex items-center gap-0 glass rounded-xl overflow-hidden border border-[var(--border-default)]">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 transition-colors">−</button>
                <span className="px-4 text-white font-semibold min-w-[40px] text-center">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 transition-colors">+</button>
              </div>

              <button onClick={addToCart}
                className={`flex-1 btn-primary py-3 rounded-xl flex items-center justify-center gap-2 font-semibold ${addedToCart ? '!bg-emerald-500 !shadow-emerald-500/30' : ''}`}>
                <ShoppingCart size={18} />
                {addedToCart ? '✓ Added to Cart!' : 'Add to Cart'}
              </button>

              <button onClick={() => setWishlisted(!wishlisted)}
                className={`btn-ghost px-4 rounded-xl ${wishlisted ? 'text-rose-400 border-rose-500/30' : ''}`}>
                <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Trust badges */}
            <div className="flex gap-4 text-xs text-white/40">
              <span className="flex items-center gap-1.5"><Shield size={13} className="text-emerald-400" /> Secure checkout</span>
              <span className="flex items-center gap-1.5"><Package size={13} className="text-cyan-400" /> Free shipping $99+</span>
              <span className="flex items-center gap-1.5"><Zap size={13} className="text-amber-400" /> Ships in 24h</span>
            </div>

            {/* Rate this product */}
            <div className="mt-6 pt-6 border-t border-[var(--border-subtle)]">
              <p className="text-sm text-white/40 mb-2">Rate this product to improve your recommendations:</p>
              <div className="flex items-center gap-2">
                {[1,2,3,4,5].map(r => (
                  <button key={r} onClick={() => submitRating(r)} disabled={ratingSubmitted}
                    className={`text-2xl transition-all ${r <= userRating ? 'scale-110' : 'opacity-30 hover:opacity-70'} disabled:cursor-default`}>
                    ⭐
                  </button>
                ))}
                {ratingSubmitted && <span className="text-emerald-400 text-sm ml-2">Thanks! Recommendations updated.</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Similar products */}
        <div className="border-t border-[var(--border-subtle)] pt-12 space-y-12">
          <RecommendationSection
            title="Similar Products"
            subtitle="Content-based — matching features, category, and description"
            strategy="content"
            endpoint="/api/recommendations/content"
            icon={<Sparkles size={18} />}
            seedProductId={params.id}
          />
          <RecommendationSection
            title="Trending Now"
            subtitle="Most-viewed products this week"
            strategy="trending"
            endpoint="/api/recommendations/trending"
            icon={<TrendingUp size={18} />}
          />
        </div>
      </div>
    </main>
  );
}

'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart, Star, TrendingUp, Users, Sparkles, Eye } from 'lucide-react';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  showReason?: boolean;
  rank?: number;
}

export default function ProductCard({ product, onAddToCart, showReason = false, rank }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [imgError, setImgError] = useState(false);

  const discount = product.original_price && product.original_price > product.price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex((i: { product: { id: string } }) => i.product.id === product.id);
    if (idx >= 0) cart[idx].quantity += 1;
    else cart.push({ product, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));

    if (onAddToCart) onAddToCart(product);

    // Track interaction
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product_id: product.id, interaction_type: 'cart' }),
      }).catch(() => {});
    }

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlisted(!wishlisted);

    const token = localStorage.getItem('auth_token');
    if (token) {
      fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product_id: product.id, interaction_type: wishlisted ? 'view' : 'wishlist' }),
      }).catch(() => {});
    }
  };

  const handleView = () => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product_id: product.id, interaction_type: 'view' }),
      }).catch(() => {});
    }
  };

  const reasonIcon = () => {
    const reason = product.recommendation_reason || '';
    if (reason.includes('similar') || reason.includes('Similar')) return <Eye size={10} />;
    if (reason.includes('users') || reason.includes('Users')) return <Users size={10} />;
    if (reason.includes('Trending') || reason.includes('Popular')) return <TrendingUp size={10} />;
    return <Sparkles size={10} />;
  };

  return (
    <Link href={`/products/${product.id}`} onClick={handleView}>
      <div className="product-card glass rounded-2xl overflow-hidden border border-[var(--border-default)] cursor-pointer group h-full flex flex-col">
        {/* Image */}
        <div className="relative overflow-hidden bg-[var(--bg-elevated)]" style={{ aspectRatio: '4/3' }}>
          {!imgError ? (
            <Image src={product.image_url} alt={product.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" onError={() => setImgError(true)} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">🛍️</div>
          )}

          {/* Overlay badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount > 0 && <span className="badge-sale">-{discount}%</span>}
            {product.recommendation_reason?.includes('Trending') && <span className="badge-trending">🔥 Hot</span>}
          </div>

          {rank && rank <= 3 && (
            <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-xs font-bold text-[#060b18]">
              #{rank}
            </div>
          )}

          {/* Wishlist */}
          <button onClick={handleWishlist} className={`absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 ${wishlisted ? 'bg-rose-500 text-white' : 'glass text-white/60 hover:text-rose-400'}`}>
            <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1 gap-2">
          {/* Category & Reason */}
          <div className="flex items-center justify-between">
            <span className="tag-pill">{product.subcategory || product.category}</span>
            {showReason && product.recommendation_reason && (
              <span className="flex items-center gap-1 text-cyan-400 text-[10px] font-medium">
                {reasonIcon()}
                <span className="max-w-[100px] truncate">{product.recommendation_reason}</span>
              </span>
            )}
          </div>

          {/* Name */}
          <h3 className="text-white/90 font-semibold text-sm leading-snug line-clamp-2 group-hover:text-cyan-300 transition-colors" style={{ fontFamily: 'Syne, sans-serif' }}>
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={11} className={s <= Math.round(product.rating) ? 'star-filled fill-current' : 'star-empty fill-current'} />
              ))}
            </div>
            <span className="text-white/40 text-xs">({product.review_count?.toLocaleString()})</span>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Price + Cart */}
          <div className="flex items-center justify-between mt-auto pt-2 border-t border-[var(--border-subtle)]">
            <div>
              <span className="text-white font-700 text-base" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>
                ${product.price.toFixed(2)}
              </span>
              {discount > 0 && (
                <span className="text-white/30 text-xs line-through ml-2">${product.original_price?.toFixed(2)}</span>
              )}
            </div>
            <button onClick={handleAddToCart}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${addedToCart ? 'bg-emerald-500 text-white' : 'btn-primary'}`}>
              <ShoppingCart size={12} />
              {addedToCart ? 'Added!' : 'Add'}
            </button>
          </div>

          {/* Score bar (if recommendation score exists) */}
          {product.score !== undefined && product.score > 0 && (
            <div className="mt-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-white/30 text-[10px]">Match Score</span>
                <span className="text-cyan-400 text-[10px] font-mono">{(product.score * 100).toFixed(0)}%</span>
              </div>
              <div className="h-1 rounded-full bg-white/5">
                <div className="score-bar" style={{ width: `${Math.min(product.score * 100, 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

'use client';
import { useState, useEffect, useRef } from 'react';
import { Users, Sparkles, TrendingUp, Brain, ChevronLeft, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import { Product } from '@/types';

interface RecommendationSectionProps {
  title: string;
  subtitle?: string;
  strategy: 'hybrid' | 'collaborative' | 'content' | 'trending';
  endpoint: string;
  icon?: React.ReactNode;
  accentColor?: string;
  seedProductId?: string;
}

const STRATEGY_ICONS: Record<string, React.ReactNode> = {
  hybrid: <Brain size={18} />,
  collaborative: <Users size={18} />,
  content: <Sparkles size={18} />,
  trending: <TrendingUp size={18} />,
};

const STRATEGY_COLORS: Record<string, string> = {
  hybrid: 'var(--accent-cyan)',
  collaborative: 'var(--accent-blue)',
  content: 'var(--accent-purple)',
  trending: 'var(--accent-amber)',
};

export default function RecommendationSection({
  title, subtitle, strategy, endpoint, icon, accentColor, seedProductId,
}: RecommendationSectionProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [strategyLabel, setStrategyLabel] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const color = accentColor || STRATEGY_COLORS[strategy] || 'var(--accent-cyan)';
  const iconEl = icon || STRATEGY_ICONS[strategy];

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const url = new URL(endpoint, window.location.origin);
    url.searchParams.set('k', '16');
    if (seedProductId) url.searchParams.set('seed', seedProductId);

    fetch(url.toString(), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(r => r.json())
      .then(json => {
        if (json.data?.products) {
          setProducts(json.data.products);
          setStrategyLabel(json.data.strategy || strategy);
        } else if (json.error) {
          setError(json.error);
        }
      })
      .catch(() => setError('Failed to load recommendations'))
      .finally(() => setLoading(false));
  }, [endpoint, strategy, seedProductId]);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -320 : 320, behavior: 'smooth' });
  };

  if (error) return null; // Silent fail for UX

  return (
    <section className="py-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30`, color }}>
            {iconEl}
          </div>
          <div>
            <h2 className="text-white font-bold text-lg leading-tight" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</h2>
            {subtitle && <p className="text-white/40 text-xs mt-0.5">{subtitle}</p>}
          </div>
          {!loading && products.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border" style={{ color, borderColor: `${color}40`, background: `${color}10` }}>
              {strategyLabel}
            </span>
          )}
        </div>

        {/* Scroll buttons */}
        {!loading && products.length > 4 && (
          <div className="hidden md:flex gap-2">
            <button onClick={() => scroll('left')} className="btn-ghost w-8 h-8 rounded-lg flex items-center justify-center">
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => scroll('right')} className="btn-ghost w-8 h-8 rounded-lg flex items-center justify-center">
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Products */}
      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-56 rounded-2xl shimmer" style={{ height: '340px', animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex items-center gap-3 text-white/30 py-8">
          <AlertCircle size={18} />
          <span className="text-sm">No recommendations available yet — explore some products first!</span>
        </div>
      ) : (
        <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {products.map((product, i) => (
            <div key={product.id} className="flex-shrink-0 w-56" style={{ animationDelay: `${i * 0.05}s` }}>
              <ProductCard product={product} showReason rank={i + 1 <= 3 ? i + 1 : undefined} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

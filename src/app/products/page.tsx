'use client';
import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, X, ChevronDown, Grid3X3, LayoutList } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import ProductCard from '@/components/products/ProductCard';
import { Product } from '@/types';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Sports', 'Beauty', 'Home & Garden', 'Toys', 'Health', 'Food', 'Automotive'];
const SORTS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('popular');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [gridCols, setGridCols] = useState(4);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ sort, page: String(page), per_page: '24' });
    if (category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);
    if (minRating) params.set('min_rating', minRating);

    try {
      const res = await fetch(`/api/products?${params}`);
      const json = await res.json();
      setProducts(json.data || []);
      setTotal(json.total || 0);
      setTotalPages(json.total_pages || 1);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [category, sort, page, search, minPrice, maxPrice, minRating]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const clearFilters = () => {
    setCategory('All'); setSort('popular'); setMinPrice('');
    setMaxPrice(''); setMinRating(''); setSearch(''); setPage(1);
  };

  const hasFilters = category !== 'All' || minPrice || maxPrice || minRating || search;

  return (
    <main className="min-h-screen pt-16">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>All Products</h1>
          <p className="text-white/40">{total > 0 ? `${total} products found` : 'Browse our curated catalog'}</p>
        </div>

        {/* Search + filters bar */}
        <div className="flex flex-wrap gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products…" className="input-field pl-10 h-10" />
          </div>

          {/* Sort */}
          <div className="relative">
            <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
              className="input-field h-10 pr-8 appearance-none cursor-pointer min-w-[160px]"
              style={{ paddingRight: '2rem' }}>
              {SORTS.map(s => <option key={s.value} value={s.value} style={{ background: '#0f1729' }}>{s.label}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
          </div>

          {/* Filters toggle */}
          <button onClick={() => setFiltersOpen(!filtersOpen)}
            className={`btn-ghost h-10 px-4 rounded-lg flex items-center gap-2 text-sm ${filtersOpen ? 'border-cyan-500/40 text-cyan-400' : ''}`}>
            <SlidersHorizontal size={14} />
            Filters
            {hasFilters && <span className="w-2 h-2 rounded-full bg-cyan-400" />}
          </button>

          {/* Grid toggle */}
          <button onClick={() => setGridCols(gridCols === 4 ? 2 : 4)} className="btn-ghost h-10 w-10 rounded-lg flex items-center justify-center">
            {gridCols === 4 ? <LayoutList size={16} /> : <Grid3X3 size={16} />}
          </button>

          {hasFilters && (
            <button onClick={clearFilters} className="h-10 px-4 rounded-lg flex items-center gap-1.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors">
              <X size={14} /> Clear
            </button>
          )}
        </div>

        {/* Expanded filters */}
        {filtersOpen && (
          <div className="glass rounded-xl p-5 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs text-white/40 mb-2 block">Min Price ($)</label>
              <input type="number" value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(1); }}
                placeholder="0" className="input-field h-9 text-sm" />
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Max Price ($)</label>
              <input type="number" value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(1); }}
                placeholder="∞" className="input-field h-9 text-sm" />
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Min Rating</label>
              <select value={minRating} onChange={e => { setMinRating(e.target.value); setPage(1); }}
                className="input-field h-9 text-sm appearance-none">
                <option value="" style={{ background: '#0f1729' }}>Any</option>
                {[4.5, 4.0, 3.5, 3.0].map(r => <option key={r} value={r} style={{ background: '#0f1729' }}>⭐ {r}+</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8" style={{ scrollbarWidth: 'none' }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => { setCategory(cat); setPage(1); }}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${category === cat ? 'btn-primary' : 'btn-ghost'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Products grid */}
        {loading ? (
          <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>
            {[...Array(12)].map((_, i) => (
              <div key={i} className="rounded-2xl shimmer" style={{ height: '360px' }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>No products found</h3>
            <p className="text-white/40 mb-6">Try adjusting your filters or search query</p>
            <button onClick={clearFilters} className="btn-primary px-6 py-2.5 rounded-xl">Clear Filters</button>
          </div>
        ) : (
          <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${Math.min(gridCols, 4)}, minmax(0, 1fr))` }}>
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="btn-ghost px-4 py-2 rounded-lg text-sm disabled:opacity-30">← Prev</button>
            {[...Array(Math.min(totalPages, 5))].map((_, i) => {
              const p = i + 1;
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium ${page === p ? 'btn-primary' : 'btn-ghost'}`}>{p}</button>
              );
            })}
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
              className="btn-ghost px-4 py-2 rounded-lg text-sm disabled:opacity-30">Next →</button>
          </div>
        )}
      </div>
    </main>
  );
}

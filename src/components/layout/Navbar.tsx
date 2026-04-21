'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, User, BarChart3, Search, Zap, Menu, X, LogOut, Package } from 'lucide-react';

interface NavUser { id: string; name: string; email: string; }

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cart.reduce((s: number, i: { quantity: number }) => s + i.quantity, 0));

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const handleCartUpdate = () => {
      const c = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartCount(c.reduce((s: number, i: { quantity: number }) => s + i.quantity, 0));
    };
    window.addEventListener('cart-updated', handleCartUpdate);

    return () => { window.removeEventListener('scroll', handleScroll); window.removeEventListener('cart-updated', handleCartUpdate); };
  }, []);

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('auth_token');
    document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    setUser(null);
    router.push('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const links = [
    { href: '/products', label: 'Shop' },
    { href: '/analytics', label: 'ML Metrics' },
  ];

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass border-b border-[var(--border-subtle)]' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg group-hover:shadow-cyan-500/30 transition-shadow">
                <Zap size={16} className="text-[#060b18]" strokeWidth={2.5} />
              </div>
              <span className="font-display text-lg font-800 tracking-tight text-white" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>
                NexaShop
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-8">
              {links.map(l => (
                <Link key={l.href} href={l.href} className={`nav-link ${pathname.startsWith(l.href) ? 'active' : ''}`}>
                  {l.label}
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <button onClick={() => setSearchOpen(true)} className="btn-ghost w-9 h-9 rounded-lg flex items-center justify-center">
                <Search size={16} />
              </button>

              {/* Cart */}
              <Link href="/cart" className="btn-ghost w-9 h-9 rounded-lg flex items-center justify-center relative">
                <ShoppingCart size={16} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-400 text-[#060b18] text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              {/* User */}
              {user ? (
                <div className="hidden md:flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-default)' }}>
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-xs font-bold text-[#060b18]">
                      {user.name[0].toUpperCase()}
                    </div>
                    <span className="text-sm text-white/70 font-medium max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                  </div>
                  <button onClick={logout} className="btn-ghost w-9 h-9 rounded-lg flex items-center justify-center" title="Logout">
                    <LogOut size={15} />
                  </button>
                </div>
              ) : (
                <Link href="/auth/login" className="hidden md:flex btn-primary px-4 py-2 rounded-lg text-sm items-center gap-1.5">
                  <User size={14} />
                  Sign In
                </Link>
              )}

              {/* Mobile menu */}
              <button className="md:hidden btn-ghost w-9 h-9 rounded-lg flex items-center justify-center" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden glass border-t border-[var(--border-subtle)] p-4 space-y-2">
            {links.map(l => (
              <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-white/70 hover:text-white transition-colors">
                {l.label}
              </Link>
            ))}
            {user ? (
              <button onClick={() => { logout(); setMobileOpen(false); }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-white/50 w-full">
                <LogOut size={14} /> Sign Out
              </button>
            ) : (
              <Link href="/auth/login" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg btn-primary justify-center">
                <User size={14} /> Sign In
              </Link>
            )}
          </div>
        )}
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-20 px-4" style={{ background: 'rgba(6,11,24,0.8)', backdropFilter: 'blur(8px)' }}
          onClick={(e) => e.target === e.currentTarget && setSearchOpen(false)}>
          <div className="w-full max-w-2xl glass rounded-2xl p-4 shadow-2xl animated-border">
            <form onSubmit={handleSearch} className="flex gap-3">
              <Search size={18} className="text-cyan-400 mt-3 flex-shrink-0" />
              <input autoFocus value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products, brands, categories..." className="input-field flex-1 bg-transparent border-none shadow-none px-0 text-lg"
                style={{ boxShadow: 'none' }} />
              <button type="submit" className="btn-primary px-4 py-2 rounded-xl text-sm whitespace-nowrap">Search</button>
            </form>
            <p className="text-xs text-white/30 mt-2 ml-7">Press ESC to close</p>
          </div>
        </div>
      )}
    </>
  );
}

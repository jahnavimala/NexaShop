'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, Zap, Package, Shield } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { Product } from '@/types';

interface CartItem { product: Product; quantity: number; }

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkingOut, setCheckingOut] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
  }, []);

  const updateQty = (id: string, delta: number) => {
    const updated = cart.map(i => i.product.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i).filter(i => i.quantity > 0);
    setCart(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cart-updated'));
  };

  const remove = (id: string) => {
    const updated = cart.filter(i => i.product.id !== id);
    setCart(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cart-updated'));
  };

  const subtotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const shipping = subtotal >= 99 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleCheckout = async () => {
    setCheckingOut(true);
    // Track purchases
    const token = localStorage.getItem('auth_token');
    if (token) {
      for (const item of cart) {
        await fetch('/api/interactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ product_id: item.product.id, interaction_type: 'purchase', metadata: { quantity: item.quantity } }),
        }).catch(() => {});
      }
    }
    await new Promise(r => setTimeout(r, 1500));
    localStorage.setItem('cart', '[]');
    window.dispatchEvent(new Event('cart-updated'));
    setCart([]);
    setCheckingOut(false);
    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <main className="min-h-screen pt-16 flex items-center justify-center">
        <Navbar />
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-3xl font-bold mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>Order Placed!</h1>
          <p className="text-white/50 mb-6">Your purchase has been tracked and will improve your future recommendations.</p>
          <div className="glass rounded-xl p-4 mb-8 text-sm text-white/60">
            <Zap size={14} className="inline text-cyan-400 mr-1" />
            Our ML engine just updated your taste profile based on this purchase.
          </div>
          <Link href="/products" className="btn-primary px-8 py-3 rounded-xl inline-flex items-center gap-2">
            <ShoppingCart size={16} /> Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-16">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/products" className="btn-ghost w-9 h-9 rounded-lg flex items-center justify-center">
            <ArrowLeft size={16} />
          </Link>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>
            Shopping Cart <span className="text-white/30 text-xl">({cart.length})</span>
          </h1>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-24">
            <ShoppingCart size={48} className="text-white/20 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-white/40 mb-6">Discover products tailored just for you</p>
            <Link href="/products" className="btn-primary px-8 py-3 rounded-xl inline-flex">Browse Products</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map(item => (
                <div key={item.product.id} className="glass rounded-2xl p-4 flex gap-4 items-center border border-[var(--border-default)] hover:border-cyan-500/20 transition-colors">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[var(--bg-elevated)] flex-shrink-0">
                    <Image src={item.product.image_url} alt={item.product.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.product.id}`} className="font-semibold text-white hover:text-cyan-300 transition-colors line-clamp-1 block" style={{ fontFamily: 'Syne, sans-serif' }}>
                      {item.product.name}
                    </Link>
                    <p className="text-white/40 text-xs mt-0.5">{item.product.brand} · {item.product.category}</p>
                    <p className="text-cyan-400 font-bold mt-1">${item.product.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.product.id, -1)} className="btn-ghost w-8 h-8 rounded-lg flex items-center justify-center">
                      <Minus size={14} />
                    </button>
                    <span className="text-white font-semibold w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.product.id, 1)} className="btn-ghost w-8 h-8 rounded-lg flex items-center justify-center">
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">${(item.product.price * item.quantity).toFixed(2)}</p>
                    <button onClick={() => remove(item.product.id)} className="text-white/30 hover:text-rose-400 transition-colors mt-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="glass rounded-2xl p-6 border border-[var(--border-default)] sticky top-20">
                <h2 className="text-lg font-bold mb-5" style={{ fontFamily: 'Syne, sans-serif' }}>Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-white/60"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between text-white/60">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-emerald-400' : ''}>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-white/60"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                  <div className="border-t border-[var(--border-subtle)] pt-3 flex justify-between font-bold text-white">
                    <span>Total</span><span className="text-xl gradient-text-cyan">${total.toFixed(2)}</span>
                  </div>
                </div>
                {subtotal < 99 && (
                  <p className="text-xs text-white/40 mt-3">Add ${(99 - subtotal).toFixed(2)} more for free shipping</p>
                )}
                <button onClick={handleCheckout} disabled={checkingOut}
                  className="btn-primary w-full py-3.5 rounded-xl mt-5 flex items-center justify-center gap-2 font-bold">
                  {checkingOut ? '⏳ Processing…' : <><Zap size={16} /> Checkout & Track Purchase</>}
                </button>
                <div className="flex items-center justify-center gap-4 mt-4 text-xs text-white/30">
                  <span className="flex items-center gap-1"><Shield size={11} /> Secure</span>
                  <span className="flex items-center gap-1"><Package size={11} /> Fast shipping</span>
                </div>
                <p className="text-xs text-white/25 text-center mt-3">
                  Purchase updates your ML recommendation profile
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

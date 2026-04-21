'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Zap, ArrowRight, Brain, Users, Sparkles, TrendingUp, BarChart3, ShieldCheck, Package } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import RecommendationSection from '@/components/recommendations/RecommendationSection';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const parsed = JSON.parse(user);
      setIsLoggedIn(true);
      setUserName(parsed.name?.split(' ')[0] || 'there');
    }
  }, []);

  const seedDatabase = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const data = await res.json();
      if (data.message) setSeedDone(true);
    } catch {
      alert('Seed failed — check console');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <main className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-24 pb-20 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full opacity-20" style={{ background: 'radial-gradient(ellipse, #00d4ff 0%, #4f8ef7 40%, transparent 70%)', filter: 'blur(60px)' }} />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-white/60 mb-8 animated-border">
            <Brain size={14} className="text-cyan-400" />
            Hybrid ML Recommendation Engine
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>
            {isLoggedIn ? (
              <>
                Welcome back,{' '}
                <span className="gradient-text-cyan">{userName}</span> ✦
              </>
            ) : (
              <>
                Shop smarter with{' '}
                <span className="gradient-text-cyan">AI</span> that{' '}
                <span className="gradient-text-warm">knows you</span>
              </>
            )}
          </h1>

          <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Our hybrid recommendation engine combines collaborative filtering, content-based analysis, and real-time interaction data to surface products you&apos;ll actually want.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/products" className="btn-primary px-8 py-3.5 rounded-xl text-base flex items-center gap-2">
              Explore Products
              <ArrowRight size={18} />
            </Link>
            {!isLoggedIn && (
              <Link href="/auth/register" className="btn-ghost px-8 py-3.5 rounded-xl text-base flex items-center gap-2">
                Create Account
              </Link>
            )}
            <button onClick={seedDatabase} disabled={isSeeding || seedDone}
              className="btn-ghost px-6 py-3.5 rounded-xl text-sm flex items-center gap-2 text-white/40">
              <Package size={14} />
              {isSeeding ? 'Seeding…' : seedDone ? '✓ Seeded!' : 'Seed Demo Data'}
            </button>
          </div>

          {/* Tech badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-12">
            {['Collaborative Filtering', 'Content-Based', 'Hybrid Scoring', 'MMR Diversity', 'Precision@K', 'NDCG@K'].map(b => (
              <span key={b} className="tag-pill">{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-[var(--border-subtle)] py-6 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Products', value: '50+', icon: '🛍️' },
            { label: 'ML Algorithms', value: '3', icon: '🧠' },
            { label: 'Metrics Tracked', value: '6+', icon: '📊' },
            { label: 'Real-time', value: '< 100ms', icon: '⚡' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-xl font-bold gradient-text-cyan" style={{ fontFamily: 'Syne, sans-serif' }}>{s.value}</div>
              <div className="text-white/40 text-xs">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      <section className="max-w-7xl mx-auto px-4 py-12 space-y-14">
        {isLoggedIn ? (
          <>
            <RecommendationSection
              title="Recommended For You"
              subtitle="Hybrid AI — collaborative + content-based fusion"
              strategy="hybrid"
              endpoint="/api/recommendations/hybrid"
              icon={<Brain size={18} />}
            />
            <RecommendationSection
              title="Users Like You Also Loved"
              subtitle="Collaborative filtering — based on similar taste profiles"
              strategy="collaborative"
              endpoint="/api/recommendations/collaborative"
              icon={<Users size={18} />}
            />
            <RecommendationSection
              title="Trending Now"
              subtitle="Velocity-based popularity in the last 7 days"
              strategy="trending"
              endpoint="/api/recommendations/trending"
              icon={<TrendingUp size={18} />}
            />
          </>
        ) : (
          <>
            <RecommendationSection
              title="Trending This Week"
              subtitle="Most popular products right now"
              strategy="trending"
              endpoint="/api/recommendations/trending"
              icon={<TrendingUp size={18} />}
            />
            <div className="glass rounded-2xl p-10 text-center animated-border">
              <Brain size={40} className="text-cyan-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
                Unlock Personalized Recommendations
              </h3>
              <p className="text-white/50 max-w-md mx-auto mb-6">
                Sign in to activate our hybrid ML engine — get recommendations tailored to your exact taste based on collaborative filtering and content analysis.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/auth/register" className="btn-primary px-6 py-3 rounded-xl text-sm flex items-center gap-2">
                  <Zap size={14} /> Get Started
                </Link>
                <Link href="/auth/login" className="btn-ghost px-6 py-3 rounded-xl text-sm">Sign In</Link>
              </div>
            </div>
          </>
        )}
      </section>

      {/* How it works */}
      <section className="border-t border-[var(--border-subtle)] py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
            How the ML Engine Works
          </h2>
          <p className="text-white/40 text-center mb-12">Three layers of intelligence, one seamless experience</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Users size={24} />, color: 'var(--accent-blue)', title: 'Collaborative Filtering',
                desc: 'Builds a user-item interaction matrix and uses cosine similarity to find users with matching taste profiles. Recommends products loved by your "taste twins".',
                tags: ['User-Item Matrix', 'Cosine Similarity', 'K-NN'],
              },
              {
                icon: <Sparkles size={24} />, color: 'var(--accent-purple)', title: 'Content-Based Filtering',
                desc: 'Extracts product features — TF-IDF on descriptions, category embeddings, price buckets — to find products similar to what you\'ve viewed and purchased.',
                tags: ['TF-IDF', 'Feature Vectors', 'Cosine Sim'],
              },
              {
                icon: <Brain size={24} />, color: 'var(--accent-cyan)', title: 'Hybrid + MMR',
                desc: 'Combines both scores with a weighted formula (0.55 collab + 0.35 content + 0.1 popularity). Uses Maximal Marginal Relevance for diversity.',
                tags: ['Weighted Fusion', 'MMR Diversity', 'Real-Time'],
              },
            ].map(item => (
              <div key={item.title} className="glass rounded-2xl p-6 product-card">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: `${item.color}18`, border: `1px solid ${item.color}30`, color: item.color }}>
                  {item.icon}
                </div>
                <h3 className="font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>{item.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed mb-4">{item.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map(t => <span key={t} className="tag-pill" style={{ color: item.color, borderColor: `${item.color}30` }}>{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto glass rounded-3xl p-10 text-center glow-cyan animated-border">
          <BarChart3 size={36} className="text-cyan-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
            Evaluate the ML Performance
          </h2>
          <p className="text-white/50 mb-6 text-sm">
            View live Precision@K, Recall@K, NDCG@K, coverage and diversity metrics computed on real user interaction data.
          </p>
          <Link href="/analytics" className="btn-primary px-8 py-3 rounded-xl inline-flex items-center gap-2">
            <BarChart3 size={16} />
            Open Analytics Dashboard
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 text-white/30 text-sm">
          <Zap size={14} className="text-cyan-400" />
          <span>NexaShop — ML Recommendation System</span>
          <ShieldCheck size={14} />
          <span>Built with Next.js + TypeScript + Supabase</span>
        </div>
      </footer>
    </main>
  );
}

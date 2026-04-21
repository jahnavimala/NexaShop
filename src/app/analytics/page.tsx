'use client';
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend } from 'recharts';
import { Brain, Users, Target, Activity, Zap, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

interface StrategyMetrics {
  precision_at_k: Record<number, number>;
  recall_at_k: Record<number, number>;
  ndcg_at_k: Record<number, number>;
  f1_at_k: Record<number, number>;
  coverage: number;
  diversity: number;
  novelty: number;
}

interface MetricsData {
  collaborative: StrategyMetrics;
  content: StrategyMetrics;
  hybrid: StrategyMetrics;
  summary: {
    total_interactions: number;
    unique_users: number;
    unique_products: number;
    interaction_breakdown: Record<string, number>;
    test_users_evaluated: number;
    train_size: number;
    test_size: number;
  };
}

const COLORS = {
  hybrid: '#00d4ff',
  collaborative: '#4f8ef7',
  content: '#a78bfa',
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (!active || !payload) return null;
  return (
    <div className="glass rounded-xl p-3 border border-[var(--border-default)] shadow-xl">
      <p className="text-white/60 text-xs mb-2">K = {label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-white/60 capitalize">{p.name}:</span>
          <span className="font-mono font-semibold text-white">{(p.value * 100).toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'precision' | 'recall' | 'ndcg' | 'f1'>('precision');
  const [refreshing, setRefreshing] = useState(false);

  const fetchMetrics = async () => {
    setRefreshing(true);
    setError('');
    const token = localStorage.getItem('auth_token');
    try {
      const res = await fetch('/api/metrics', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      if (json.data.message) { setError(json.data.message); }
      else { setMetrics(json.data); }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to fetch metrics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchMetrics(); }, []);

  const getStrategyAtK = (strategy: StrategyMetrics | undefined, key: keyof Pick<StrategyMetrics, 'precision_at_k'|'recall_at_k'|'ndcg_at_k'|'f1_at_k'>, k: number): number => {
    return strategy?.[key]?.[k] ?? 0;
  };

  const getChartData = (metricKey: 'precision_at_k' | 'recall_at_k' | 'ndcg_at_k' | 'f1_at_k') => {
    if (!metrics) return [];
    const ks = [5, 10, 20];
    return ks.map(k => ({
      k: String(k),
      hybrid: getStrategyAtK(metrics.hybrid, metricKey, k),
      collaborative: getStrategyAtK(metrics.collaborative, metricKey, k),
      content: getStrategyAtK(metrics.content, metricKey, k),
    }));
  };

  const metricKeyMap: Record<string, 'precision_at_k' | 'recall_at_k' | 'ndcg_at_k' | 'f1_at_k'> = {
    precision: 'precision_at_k',
    recall: 'recall_at_k',
    ndcg: 'ndcg_at_k',
    f1: 'f1_at_k',
  };

  const radarData = metrics ? [
    { metric: 'Precision@10', hybrid: (metrics.hybrid.precision_at_k[10] ?? 0) * 100, collaborative: (metrics.collaborative.precision_at_k[10] ?? 0) * 100, content: (metrics.content.precision_at_k[10] ?? 0) * 100 },
    { metric: 'Recall@10',   hybrid: (metrics.hybrid.recall_at_k[10] ?? 0) * 100,    collaborative: (metrics.collaborative.recall_at_k[10] ?? 0) * 100,    content: (metrics.content.recall_at_k[10] ?? 0) * 100 },
    { metric: 'NDCG@10',     hybrid: (metrics.hybrid.ndcg_at_k[10] ?? 0) * 100,      collaborative: (metrics.collaborative.ndcg_at_k[10] ?? 0) * 100,      content: (metrics.content.ndcg_at_k[10] ?? 0) * 100 },
    { metric: 'Coverage',    hybrid: (metrics.hybrid.coverage ?? 0) * 100,            collaborative: (metrics.collaborative.coverage ?? 0) * 100,            content: (metrics.content.coverage ?? 0) * 100 },
    { metric: 'Diversity',   hybrid: (metrics.hybrid.diversity ?? 0) * 100,           collaborative: (metrics.collaborative.diversity ?? 0) * 100,           content: (metrics.content.diversity ?? 0) * 100 },
  ] : [];

  const interactionChart = metrics?.summary?.interaction_breakdown
    ? Object.entries(metrics.summary.interaction_breakdown).map(([type, count]) => ({ type, count }))
    : [];

  return (
    <main className="min-h-screen pt-16">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text-cyan" style={{ fontFamily: 'Syne, sans-serif' }}>ML Analytics</h1>
            <p className="text-white/40 mt-1">Live recommendation system performance metrics</p>
          </div>
          <button onClick={fetchMetrics} disabled={refreshing}
            className="btn-ghost px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[...Array(8)].map((_, i) => <div key={i} className="rounded-2xl shimmer h-28" />)}
          </div>
        ) : error ? (
          <div className="glass rounded-2xl p-8 text-center mb-8">
            <AlertCircle size={36} className="text-amber-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold mb-2">Insufficient Data</h3>
            <p className="text-white/50 text-sm max-w-md mx-auto mb-6">{error}</p>
            <p className="text-white/30 text-xs">Browse products, add to cart, and make purchases to generate interaction data for evaluation.</p>
          </div>
        ) : metrics ? (
          <>
            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Interactions', value: metrics.summary.total_interactions.toLocaleString(), icon: <Activity size={18} />, color: 'var(--accent-cyan)' },
                { label: 'Unique Users', value: metrics.summary.unique_users, icon: <Users size={18} />, color: 'var(--accent-blue)' },
                { label: 'Products Covered', value: metrics.summary.unique_products, icon: <Target size={18} />, color: 'var(--accent-purple)' },
                { label: 'Users Evaluated', value: metrics.summary.test_users_evaluated, icon: <Brain size={18} />, color: 'var(--accent-emerald)' },
              ].map(stat => (
                <div key={stat.label} className="glass metric-card rounded-2xl p-5 border border-[var(--border-default)]">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${stat.color}15`, color: stat.color }}>
                      {stat.icon}
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>{stat.value}</div>
                  <div className="text-white/40 text-xs mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Train/test split info */}
            <div className="glass rounded-xl p-4 mb-8 flex flex-wrap gap-6">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 size={16} className="text-emerald-400" />
                <span className="text-white/60">Train set:</span>
                <span className="text-white font-semibold">{metrics.summary.train_size} interactions (80%)</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 size={16} className="text-cyan-400" />
                <span className="text-white/60">Test set:</span>
                <span className="text-white font-semibold">{metrics.summary.test_size} interactions (20%)</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Zap size={16} className="text-amber-400" />
                <span className="text-white/60">Split method:</span>
                <span className="text-white font-semibold">Temporal (time-ordered)</span>
              </div>
            </div>

            {/* Metric tabs */}
            <div className="glass rounded-2xl p-6 border border-[var(--border-default)] mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>
                  Performance Metrics @ K
                </h2>
                <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  {(['precision', 'recall', 'ndcg', 'f1'] as const).map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase tracking-wide transition-all ${activeTab === tab ? 'bg-cyan-500 text-[#060b18]' : 'text-white/40 hover:text-white/60'}`}>
                      {tab}@K
                    </button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={getChartData(metricKeyMap[activeTab])} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="k" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} tickLine={false} axisLine={false} label={{ value: 'K', position: 'insideBottom', offset: -5, fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
                  <YAxis tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} formatter={v => <span style={{ color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize' }}>{v}</span>} />
                  <Bar dataKey="hybrid" fill={COLORS.hybrid} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collaborative" fill={COLORS.collaborative} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="content" fill={COLORS.content} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Radar chart + Interaction breakdown */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Radar */}
              <div className="glass rounded-2xl p-6 border border-[var(--border-default)]">
                <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>Strategy Comparison</h2>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                    <Radar name="Hybrid" dataKey="hybrid" stroke={COLORS.hybrid} fill={COLORS.hybrid} fillOpacity={0.15} />
                    <Radar name="Collaborative" dataKey="collaborative" stroke={COLORS.collaborative} fill={COLORS.collaborative} fillOpacity={0.1} />
                    <Radar name="Content" dataKey="content" stroke={COLORS.content} fill={COLORS.content} fillOpacity={0.1} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} formatter={v => <span style={{ color: 'rgba(255,255,255,0.5)' }}>{v}</span>} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Interaction breakdown */}
              <div className="glass rounded-2xl p-6 border border-[var(--border-default)]">
                <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>Interaction Breakdown</h2>
                {interactionChart.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={interactionChart} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                      <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis dataKey="type" type="category" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} tickLine={false} axisLine={false} width={70} />
                      <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="count" radius={[0, 4, 4, 0]}
                        fill="url(#barGradient)" />
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#4f8ef7" />
                          <stop offset="100%" stopColor="#00d4ff" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[280px] flex items-center justify-center text-white/30 text-sm">No interaction data</div>
                )}
              </div>
            </div>

            {/* Metric summary table */}
            <div className="glass rounded-2xl p-6 border border-[var(--border-default)]">
              <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>Detailed Metrics Table</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)]">
                      <th className="text-left text-white/40 font-medium pb-3 pr-6">Metric</th>
                      {(['hybrid', 'collaborative', 'content'] as const).map(s => (
                        <th key={s} className="text-right text-white/40 font-medium pb-3 px-4 capitalize" style={{ color: COLORS[s] }}>
                          {s === 'hybrid' ? '🏆 Hybrid' : s === 'collaborative' ? '👥 Collab' : '✨ Content'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {([
                      { label: 'Precision@5',  getValue: (m: StrategyMetrics) => m.precision_at_k[5]  ?? 0 },
                      { label: 'Precision@10', getValue: (m: StrategyMetrics) => m.precision_at_k[10] ?? 0 },
                      { label: 'Recall@5',     getValue: (m: StrategyMetrics) => m.recall_at_k[5]     ?? 0 },
                      { label: 'Recall@10',    getValue: (m: StrategyMetrics) => m.recall_at_k[10]    ?? 0 },
                      { label: 'NDCG@10',      getValue: (m: StrategyMetrics) => m.ndcg_at_k[10]      ?? 0 },
                      { label: 'F1@10',        getValue: (m: StrategyMetrics) => m.f1_at_k[10]        ?? 0 },
                      { label: 'Coverage',     getValue: (m: StrategyMetrics) => m.coverage            ?? 0 },
                      { label: 'Diversity',    getValue: (m: StrategyMetrics) => m.diversity           ?? 0 },
                    ] as { label: string; getValue: (m: StrategyMetrics) => number }[]).map(row => {
                      const vals = {
                        hybrid: row.getValue(metrics.hybrid),
                        collaborative: row.getValue(metrics.collaborative),
                        content: row.getValue(metrics.content),
                      };
                      const maxVal = Math.max(...Object.values(vals));
                      return (
                        <tr key={row.label}>
                          <td className="py-3 pr-6 font-medium text-white/70 font-mono text-xs">{row.label}</td>
                          {(['hybrid', 'collaborative', 'content'] as const).map(s => {
                            const val = vals[s];
                            const isWinner = val === maxVal && maxVal > 0;
                            return (
                              <td key={s} className={`py-3 px-4 text-right font-mono text-xs ${isWinner ? 'font-bold' : ''}`}
                                style={{ color: isWinner ? COLORS[s] : 'rgba(255,255,255,0.5)' }}>
                                {(val * 100).toFixed(2)}%{isWinner && ' ✓'}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-white/25 mt-4">
                ✓ = best performing strategy for each metric. Higher is better for all metrics.
              </p>
            </div>

            {/* A/B Test summary */}
            <div className="glass rounded-2xl p-6 border border-[var(--border-default)] mt-6">
              <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
                🧪 A/B Test: Hybrid vs Collaborative
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {(['hybrid', 'collaborative'] as const).map(s => {
                  const p10 = (metrics[s].precision_at_k[10] ?? 0) * 100;
                  const r10 = (metrics[s].recall_at_k[10] ?? 0) * 100;
                  const isWinner = s === 'hybrid'
                    ? (metrics.hybrid.precision_at_k[10] ?? 0) >= (metrics.collaborative.precision_at_k[10] ?? 0)
                    : (metrics.collaborative.precision_at_k[10] ?? 0) > (metrics.hybrid.precision_at_k[10] ?? 0);
                  return (
                    <div key={s} className={`rounded-xl p-4 border ${isWinner ? 'border-cyan-500/30' : 'border-[var(--border-default)]'}`}
                      style={{ background: isWinner ? 'rgba(0,212,255,0.05)' : 'rgba(255,255,255,0.02)' }}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">{isWinner ? '🏆' : '📊'}</span>
                        <span className="font-bold capitalize" style={{ color: COLORS[s], fontFamily: 'Syne, sans-serif' }}>
                          Strategy {s === 'hybrid' ? 'A (Hybrid)' : 'B (Collaborative)'}
                        </span>
                        {isWinner && <span className="badge-new">Winner</span>}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Precision@10', val: p10 },
                          { label: 'Recall@10', val: r10 },
                        ].map(m => (
                          <div key={m.label}>
                            <div className="text-xs text-white/40 mb-1">{m.label}</div>
                            <div className="text-lg font-bold font-mono" style={{ color: COLORS[s] }}>{m.val.toFixed(2)}%</div>
                            <div className="h-1 rounded-full bg-white/5 mt-1">
                              <div className="h-1 rounded-full" style={{ width: `${m.val}%`, background: COLORS[s] }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}

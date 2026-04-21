export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const k = parseInt(searchParams.get('k') || '12');
    const category = searchParams.get('category');
    const window = searchParams.get('window') || '7d'; // 7d, 30d, all

    const supabase = getAdminClient();

    // Time window
    const windowDays: Record<string, number> = { '24h': 1, '7d': 7, '30d': 30, all: 365 };
    const days = windowDays[window] || 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    // Aggregate interactions by product in the time window
    const { data: interactions } = await supabase
      .from('interactions')
      .select('product_id, interaction_type, weight')
      .gte('timestamp', since);

    if (!interactions || interactions.length === 0) {
      // Fallback: return top-rated products
      let q = supabase.from('products').select('*').order('rating', { ascending: false }).limit(k);
      if (category) q = q.eq('category', category);
      const { data } = await q;
      return NextResponse.json({ data: { products: data || [], strategy: 'trending' } });
    }

    // Score products by interaction velocity
    const scores: Record<string, number> = {};
    for (const { product_id, interaction_type, weight } of interactions) {
      scores[product_id] = (scores[product_id] || 0) + weight;
    }

    const topIds = Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, k * 2)
      .map(([id]) => id);

    let q = supabase.from('products').select('*').in('id', topIds);
    if (category) q = q.eq('category', category);
    const { data: products } = await q;

    if (!products) return NextResponse.json({ data: { products: [], strategy: 'trending' } });

    // Sort by computed score and add trending reason
    const enriched = products
      .map(p => ({
        ...p,
        score: scores[p.id] || 0,
        recommendation_reason: `Trending in ${window === '24h' ? 'last 24 hours' : window === '7d' ? 'this week' : 'this month'}`,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, k);

    return NextResponse.json({ data: { products: enriched, strategy: 'trending', window } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Trending failed' }, { status: 500 });
  }
}

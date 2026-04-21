export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';
import { buildUserItemMatrix, collaborativeFilter } from '@/lib/ml/collaborative';

export async function GET(req: NextRequest) {
  try {
    const auth = getUserFromRequest(req);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const k = parseInt(searchParams.get('k') || '12');

    const supabase = getAdminClient();

    // Fetch all interactions for matrix building
    const { data: allInteractions } = await supabase
      .from('interactions')
      .select('user_id, product_id, weight')
      .order('timestamp', { ascending: false });

    if (!allInteractions || allInteractions.length === 0) {
      return NextResponse.json({ data: { recommendations: [], similar_users: [], matrix_coverage: 0 } });
    }

    const matrix = buildUserItemMatrix(allInteractions);
    const result = collaborativeFilter(matrix, auth.userId, k);

    if (result.recommendations.length === 0) {
      return NextResponse.json({ data: { ...result, message: 'cold_start' } });
    }

    // Fetch product details for recommendations
    const productIds = result.recommendations.map(r => r.product_id);
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .in('id', productIds);

    const productsMap = Object.fromEntries((products || []).map(p => [p.id, p]));
    const enriched = result.recommendations
      .map(r => ({ ...productsMap[r.product_id], score: r.score, recommendation_reason: r.reason }))
      .filter(p => p.id);

    return NextResponse.json({
      data: {
        products: enriched,
        similar_users: result.similar_users,
        matrix_coverage: result.matrix_coverage,
        strategy: 'collaborative',
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Collaborative filtering failed' }, { status: 500 });
  }
}

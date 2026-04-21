export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';
import { buildUserItemMatrix, collaborativeFilter } from '@/lib/ml/collaborative';
import { extractProductFeatures, computeProductSimilarities, contentBasedFilter } from '@/lib/ml/content-based';
import { hybridRecommend, coldStartRecommend, type ProductMeta } from '@/lib/ml/hybrid';

export async function GET(req: NextRequest) {
  try {
    const auth = getUserFromRequest(req);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const k = parseInt(searchParams.get('k') || '16');

    const supabase = getAdminClient();

    // Fetch all products
    const { data: allProducts } = await supabase.from('products').select('*').limit(300);
    if (!allProducts || allProducts.length === 0) {
      return NextResponse.json({ data: { products: [], strategy: 'hybrid' } });
    }

    // Fetch all interactions
    const { data: allInteractions } = await supabase
      .from('interactions')
      .select('user_id, product_id, weight')
      .order('timestamp', { ascending: false });

    // User's own interactions
    const { data: userInteractions } = await supabase
      .from('interactions')
      .select('product_id, weight')
      .eq('user_id', auth.userId)
      .order('timestamp', { ascending: false })
      .limit(100);

    const userHistory = [...new Set((userInteractions || []).map(i => i.product_id))];
    const interactionWeights: Record<string, number> = {};
    (userInteractions || []).forEach(({ product_id, weight }) => {
      interactionWeights[product_id] = (interactionWeights[product_id] || 0) + weight;
    });

    // Cold start: if user has fewer than 3 interactions
    if (userHistory.length < 3) {
      const productMetas: ProductMeta[] = allProducts.map(p => ({
        id: p.id,
        category: p.category,
        viewCount: p.view_count || p.review_count,
        purchaseCount: p.purchase_count || 0,
        rating: p.rating,
        created_at: p.created_at,
      }));

      const coldRecs = coldStartRecommend(productMetas, k);
      const productIds = coldRecs.map(r => r.product_id);
      const { data: products } = await supabase.from('products').select('*').in('id', productIds);

      const productsMap = Object.fromEntries((products || []).map(p => [p.id, p]));
      const enriched = coldRecs
        .map(r => ({ ...productsMap[r.product_id], score: r.score, recommendation_reason: r.reason }))
        .filter(p => p.id);

      return NextResponse.json({ data: { products: enriched, strategy: 'cold-start' } });
    }

    // Collaborative filtering
    const matrix = buildUserItemMatrix(allInteractions || []);
    const collabResult = collaborativeFilter(matrix, auth.userId, k * 2);

    // Content-based filtering
    const { features, productIds: allPIds } = extractProductFeatures(allProducts);
    const simMatrix = computeProductSimilarities(features, allPIds);
    const contentResult = contentBasedFilter(userHistory, simMatrix, interactionWeights, k * 2);

    // Product meta for hybrid scoring
    const productMeta: Record<string, ProductMeta> = {};
    allProducts.forEach(p => {
      productMeta[p.id] = {
        id: p.id,
        category: p.category,
        viewCount: p.view_count || p.review_count || 0,
        purchaseCount: p.purchase_count || 0,
        rating: p.rating || 0,
        created_at: p.created_at,
      };
    });

    const hybridResult = hybridRecommend(
      collabResult.recommendations,
      contentResult.recommendations,
      productMeta,
      userHistory,
      k,
    );

    const recommendedIds = hybridResult.recommendations.map(r => r.product_id);
    const { data: products } = await supabase.from('products').select('*').in('id', recommendedIds);
    const productsMap = Object.fromEntries((products || []).map(p => [p.id, p]));

    const enriched = hybridResult.recommendations
      .map(r => ({ ...productsMap[r.product_id], score: r.score, recommendation_reason: r.reason }))
      .filter(p => p.id);

    return NextResponse.json({
      data: {
        products: enriched,
        collaborative_weight: hybridResult.collaborative_weight,
        content_weight: hybridResult.content_weight,
        strategy_breakdown: hybridResult.strategy_breakdown.slice(0, 5),
        strategy: 'hybrid',
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Hybrid recommendation failed' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';
import { extractProductFeatures, computeProductSimilarities, contentBasedFilter } from '@/lib/ml/content-based';

export async function GET(req: NextRequest) {
  try {
    const auth = getUserFromRequest(req);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const k = parseInt(searchParams.get('k') || '12');
    const seedProductId = searchParams.get('seed'); // Optional: recommend similar to this product

    const supabase = getAdminClient();

    // Get all products for feature extraction
    const { data: allProducts } = await supabase.from('products').select('*').limit(200);
    if (!allProducts || allProducts.length === 0) {
      return NextResponse.json({ data: { recommendations: [], feature_weights: {} } });
    }

    // Compute product feature vectors and similarities
    const { features, productIds } = extractProductFeatures(allProducts);
    const similarityMatrix = computeProductSimilarities(features, productIds);

    let userHistory: string[] = [];
    let interactionWeights: Record<string, number> = {};

    if (seedProductId) {
      // Single product seeding (product detail page)
      userHistory = [seedProductId];
      interactionWeights = { [seedProductId]: 5.0 };
    } else {
      // Get user's interaction history
      const { data: interactions } = await supabase
        .from('interactions')
        .select('product_id, weight')
        .eq('user_id', auth.userId)
        .order('timestamp', { ascending: false })
        .limit(50);

      if (interactions) {
        // Deduplicate by product, sum weights
        const weightMap: Record<string, number> = {};
        for (const { product_id, weight } of interactions) {
          weightMap[product_id] = (weightMap[product_id] || 0) + weight;
        }
        userHistory = Object.keys(weightMap);
        interactionWeights = weightMap;
      }
    }

    const result = contentBasedFilter(userHistory, similarityMatrix, interactionWeights, k);

    const productIds2 = result.recommendations.map(r => r.product_id);
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .in('id', productIds2);

    const productsMap = Object.fromEntries((products || []).map(p => [p.id, p]));
    const enriched = result.recommendations
      .map(r => ({ ...productsMap[r.product_id], score: r.score, recommendation_reason: r.reason }))
      .filter(p => p.id);

    return NextResponse.json({
      data: {
        products: enriched,
        feature_weights: result.feature_weights,
        strategy: 'content',
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Content-based filtering failed' }, { status: 500 });
  }
}

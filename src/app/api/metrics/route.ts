export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';
import { buildUserItemMatrix, collaborativeFilter } from '@/lib/ml/collaborative';
import { extractProductFeatures, computeProductSimilarities, contentBasedFilter } from '@/lib/ml/content-based';
import { hybridRecommend, type ProductMeta } from '@/lib/ml/hybrid';
import { evaluateRecommendations } from '@/lib/ml/metrics';

export async function GET(req: NextRequest) {
  try {
    const auth = getUserFromRequest(req);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const supabase = getAdminClient();

    const { data: allInteractions } = await supabase
      .from('interactions')
      .select('user_id, product_id, weight, timestamp, interaction_type')
      .order('timestamp', { ascending: true });

    const { data: allProducts } = await supabase.from('products').select('*').limit(300);

    if (!allInteractions || allInteractions.length < 10 || !allProducts) {
      return NextResponse.json({
        data: {
          metrics: null,
          message: 'Not enough interaction data for evaluation. Interact with more products first.',
          total_interactions: allInteractions?.length || 0,
        },
      });
    }

    // Temporal train/test split: 80% train, 20% test (by time)
    const splitIdx = Math.floor(allInteractions.length * 0.8);
    const trainInteractions = allInteractions.slice(0, splitIdx);
    const testInteractions = allInteractions.slice(splitIdx);

    // Build matrix on train set
    const matrix = buildUserItemMatrix(trainInteractions.map(i => ({
      user_id: i.user_id, product_id: i.product_id, weight: i.weight,
    })));

    // Content-based setup
    const { features, productIds } = extractProductFeatures(allProducts);
    const simMatrix = computeProductSimilarities(features, productIds);
    const productMeta: Record<string, ProductMeta> = {};
    allProducts.forEach(p => {
      productMeta[p.id] = {
        id: p.id, category: p.category,
        viewCount: p.view_count || 0, purchaseCount: p.purchase_count || 0,
        rating: p.rating, created_at: p.created_at,
      };
    });

    // Ground-truth: test set interactions per user
    const testByUser: Record<string, string[]> = {};
    for (const i of testInteractions) {
      if (i.interaction_type === 'purchase' || i.interaction_type === 'cart') {
        if (!testByUser[i.user_id]) testByUser[i.user_id] = [];
        testByUser[i.user_id].push(i.product_id);
      }
    }

    const testUserIds = Object.keys(testByUser).slice(0, 30); // cap at 30 for performance

    const evalInputCollab = { testUsers: [] as { userId: string; recommended: string[]; relevant: string[] }[], categoryMap: {} as Record<string, string>, popularityMap: {} as Record<string, number>, totalCatalogSize: allProducts.length, totalInteractions: allInteractions.length };
    const evalInputContent = { ...evalInputCollab, testUsers: [] as { userId: string; recommended: string[]; relevant: string[] }[] };
    const evalInputHybrid = { ...evalInputCollab, testUsers: [] as { userId: string; recommended: string[]; relevant: string[] }[] };

    // Category & popularity maps
    allProducts.forEach(p => { evalInputCollab.categoryMap[p.id] = p.category; evalInputCollab.popularityMap[p.id] = p.review_count || 0; });
    evalInputContent.categoryMap = evalInputCollab.categoryMap;
    evalInputContent.popularityMap = evalInputCollab.popularityMap;
    evalInputHybrid.categoryMap = evalInputCollab.categoryMap;
    evalInputHybrid.popularityMap = evalInputCollab.popularityMap;

    for (const userId of testUserIds) {
      const relevant = testByUser[userId];
      const userHistory = trainInteractions.filter(i => i.user_id === userId).map(i => i.product_id);
      const iWeights: Record<string, number> = {};
      trainInteractions.filter(i => i.user_id === userId).forEach(i => { iWeights[i.product_id] = (iWeights[i.product_id] || 0) + i.weight; });

      const collab = collaborativeFilter(matrix, userId, 20);
      const content = contentBasedFilter(userHistory, simMatrix, iWeights, 20);
      const hybrid = hybridRecommend(collab.recommendations, content.recommendations, productMeta, userHistory, 20);

      evalInputCollab.testUsers.push({ userId, recommended: collab.recommendations.map(r => r.product_id), relevant });
      evalInputContent.testUsers.push({ userId, recommended: content.recommendations.map(r => r.product_id), relevant });
      evalInputHybrid.testUsers.push({ userId, recommended: hybrid.recommendations.map(r => r.product_id), relevant });
    }

    const collabMetrics = evaluateRecommendations(evalInputCollab);
    const contentMetrics = evaluateRecommendations(evalInputContent);
    const hybridMetrics = evaluateRecommendations(evalInputHybrid);

    // Aggregate interaction stats
    const uniqueUsers = new Set(allInteractions.map(i => i.user_id)).size;
    const uniqueProducts = new Set(allInteractions.map(i => i.product_id)).size;
    const interactionCounts: Record<string, number> = {};
    allInteractions.forEach(i => { interactionCounts[i.interaction_type] = (interactionCounts[i.interaction_type] || 0) + 1; });

    return NextResponse.json({
      data: {
        collaborative: collabMetrics,
        content: contentMetrics,
        hybrid: hybridMetrics,
        summary: {
          total_interactions: allInteractions.length,
          unique_users: uniqueUsers,
          unique_products: uniqueProducts,
          interaction_breakdown: interactionCounts,
          test_users_evaluated: testUserIds.length,
          train_size: trainInteractions.length,
          test_size: testInteractions.length,
        },
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Metrics computation failed' }, { status: 500 });
  }
}

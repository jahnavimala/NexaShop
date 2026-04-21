import { topK, popularityScore, recencyScore } from './utils';
import { RecommendationResult, HybridResult } from '@/types';

export interface HybridConfig {
  collaborativeWeight: number; // 0–1
  contentWeight: number;       // 0–1
  popularityBoost: number;     // 0–1
  recencyBoost: number;        // 0–1
  diversityPenalty: number;    // 0–1
}

const DEFAULT_CONFIG: HybridConfig = {
  collaborativeWeight: 0.55,
  contentWeight: 0.35,
  popularityBoost: 0.07,
  recencyBoost: 0.03,
  diversityPenalty: 0.1,
};

export interface ProductMeta {
  id: string;
  category: string;
  viewCount: number;
  purchaseCount: number;
  rating: number;
  created_at: string;
}

// ─── Hybrid Scoring ───────────────────────────────────────────────────────────

export function hybridRecommend(
  collaborativeRecs: RecommendationResult[],
  contentRecs: RecommendationResult[],
  productMeta: Record<string, ProductMeta>,
  excludeProductIds: string[],
  k = 20,
  config: HybridConfig = DEFAULT_CONFIG
): HybridResult {
  // Normalize scores to [0, 1]
  const normalize = (recs: RecommendationResult[]) => {
    const maxScore = Math.max(...recs.map(r => r.score), 1e-9);
    return Object.fromEntries(recs.map(r => [r.product_id, r.score / maxScore]));
  };

  const collabMap = normalize(collaborativeRecs);
  const contentMap = normalize(contentRecs);

  // Get all candidate products
  const candidateIds = [
    ...new Set([
      ...Object.keys(collabMap),
      ...Object.keys(contentMap),
    ]),
  ].filter(id => !excludeProductIds.includes(id));

  // Compute max popularity for normalization
  const maxPop = Math.max(
    ...Object.values(productMeta).map(m =>
      popularityScore(m.viewCount, m.purchaseCount, m.rating)
    ),
    1
  );

  const breakdown: HybridResult['strategy_breakdown'] = [];

  const candidates = candidateIds.map(pid => {
    const meta = productMeta[pid];
    const collabScore = collabMap[pid] ?? 0;
    const contentScore = contentMap[pid] ?? 0;

    const popScore = meta
      ? popularityScore(meta.viewCount, meta.purchaseCount, meta.rating) / maxPop
      : 0;

    const recScore = meta ? recencyScore(meta.created_at) : 0;

    const finalScore =
      collabScore * config.collaborativeWeight +
      contentScore * config.contentWeight +
      popScore * config.popularityBoost +
      recScore * config.recencyBoost;

    breakdown.push({ product_id: pid, collab_score: collabScore, content_score: contentScore, popularity_score: popScore, final_score: finalScore });

    let reason = 'Recommended for you';
    if (collabScore > contentScore * 1.5) reason = 'Loved by users like you';
    else if (contentScore > collabScore * 1.5) reason = 'Similar to items you loved';
    else if (popScore > 0.8) reason = 'Trending & matches your taste';

    return {
      product_id: pid,
      score: finalScore,
      reason,
      strategy: 'hybrid' as const,
    };
  });

  // MMR (Maximal Marginal Relevance) for diversity
  const selected = mmrSelection(candidates, productMeta, k, config.diversityPenalty);

  return {
    recommendations: selected,
    collaborative_weight: config.collaborativeWeight,
    content_weight: config.contentWeight,
    strategy_breakdown: breakdown.sort((a, b) => b.final_score - a.final_score).slice(0, k),
  };
}

// ─── MMR Diversity ────────────────────────────────────────────────────────────

function mmrSelection(
  candidates: RecommendationResult[],
  productMeta: Record<string, ProductMeta>,
  k: number,
  lambda: number
): RecommendationResult[] {
  if (lambda === 0) return topK(candidates, k);

  const selected: RecommendationResult[] = [];
  const remaining = [...candidates];

  while (selected.length < k && remaining.length > 0) {
    let bestIdx = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i];
      const relevance = candidate.score;

      // Penalize similarity to already selected items (by category)
      let maxSim = 0;
      for (const s of selected) {
        const catMatch =
          productMeta[candidate.product_id]?.category ===
          productMeta[s.product_id]?.category
            ? 1
            : 0;
        maxSim = Math.max(maxSim, catMatch * 0.5);
      }

      const mmrScore = (1 - lambda) * relevance - lambda * maxSim;
      if (mmrScore > bestScore) {
        bestScore = mmrScore;
        bestIdx = i;
      }
    }

    selected.push(remaining[bestIdx]);
    remaining.splice(bestIdx, 1);
  }

  return selected;
}

// ─── Cold Start ───────────────────────────────────────────────────────────────

export function coldStartRecommend(
  products: ProductMeta[],
  k = 20
): RecommendationResult[] {
  return products
    .map(p => ({
      product_id: p.id,
      score: popularityScore(p.viewCount, p.purchaseCount, p.rating) *
             recencyScore(p.created_at, 60),
      reason: 'Popular right now',
      strategy: 'cold-start' as const,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

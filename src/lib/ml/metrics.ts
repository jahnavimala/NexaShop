import { EvaluationMetrics } from '@/types';

// ─── Precision@K ──────────────────────────────────────────────────────────────

export function precisionAtK(
  recommended: string[],
  relevant: string[],
  k: number
): number {
  const topK = recommended.slice(0, k);
  const relevantSet = new Set(relevant);
  const hits = topK.filter(id => relevantSet.has(id)).length;
  return k > 0 ? hits / k : 0;
}

// ─── Recall@K ────────────────────────────────────────────────────────────────

export function recallAtK(
  recommended: string[],
  relevant: string[],
  k: number
): number {
  if (relevant.length === 0) return 0;
  const topK = recommended.slice(0, k);
  const relevantSet = new Set(relevant);
  const hits = topK.filter(id => relevantSet.has(id)).length;
  return hits / relevant.length;
}

// ─── NDCG@K ──────────────────────────────────────────────────────────────────

export function ndcgAtK(
  recommended: string[],
  relevant: string[],
  k: number
): number {
  const topK = recommended.slice(0, k);
  const relevantSet = new Set(relevant);

  // DCG
  const dcg = topK.reduce((sum, id, i) => {
    const rel = relevantSet.has(id) ? 1 : 0;
    return sum + rel / Math.log2(i + 2);
  }, 0);

  // Ideal DCG
  const idealLen = Math.min(relevant.length, k);
  const idcg = Array.from({ length: idealLen }, (_, i) => 1 / Math.log2(i + 2))
    .reduce((a, b) => a + b, 0);

  return idcg === 0 ? 0 : dcg / idcg;
}

// ─── F1@K ────────────────────────────────────────────────────────────────────

export function f1AtK(
  recommended: string[],
  relevant: string[],
  k: number
): number {
  const p = precisionAtK(recommended, relevant, k);
  const r = recallAtK(recommended, relevant, k);
  return p + r === 0 ? 0 : (2 * p * r) / (p + r);
}

// ─── Coverage ────────────────────────────────────────────────────────────────

export function catalogCoverage(
  allRecommended: string[][],
  totalCatalogSize: number
): number {
  const uniqueRecommended = new Set(allRecommended.flat());
  return totalCatalogSize > 0 ? uniqueRecommended.size / totalCatalogSize : 0;
}

// ─── Diversity (intra-list diversity) ────────────────────────────────────────

export function intralistDiversity(
  recommended: string[],
  categoryMap: Record<string, string>
): number {
  if (recommended.length < 2) return 0;
  let diffPairs = 0;
  let totalPairs = 0;
  for (let i = 0; i < recommended.length; i++) {
    for (let j = i + 1; j < recommended.length; j++) {
      totalPairs++;
      if (categoryMap[recommended[i]] !== categoryMap[recommended[j]]) {
        diffPairs++;
      }
    }
  }
  return totalPairs > 0 ? diffPairs / totalPairs : 0;
}

// ─── Novelty ────────────────────────────────────────────────────────────────

export function novelty(
  recommended: string[],
  popularityMap: Record<string, number>,
  totalInteractions: number
): number {
  if (recommended.length === 0 || totalInteractions === 0) return 0;
  const scores = recommended.map(id => {
    const pop = (popularityMap[id] || 0) / totalInteractions;
    return pop > 0 ? -Math.log2(pop) : 20; // self-information
  });
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

// ─── Full Evaluation ─────────────────────────────────────────────────────────

export interface EvalInput {
  testUsers: Array<{
    userId: string;
    recommended: string[];
    relevant: string[]; // ground-truth (held-out interactions)
  }>;
  categoryMap: Record<string, string>;
  popularityMap: Record<string, number>;
  totalCatalogSize: number;
  totalInteractions: number;
}

export function evaluateRecommendations(input: EvalInput): EvaluationMetrics {
  const ks = [5, 10, 20];
  const metrics: EvaluationMetrics = {
    precision_at_k: {},
    recall_at_k: {},
    ndcg_at_k: {},
    f1_at_k: {},
    coverage: 0,
    diversity: 0,
    novelty: 0,
    total_interactions: input.totalInteractions,
    unique_users: input.testUsers.length,
    unique_products: Object.keys(input.categoryMap).length,
  };

  for (const k of ks) {
    const precisions: number[] = [];
    const recalls: number[] = [];
    const ndcgs: number[] = [];
    const f1s: number[] = [];

    for (const { recommended, relevant } of input.testUsers) {
      if (relevant.length === 0) continue;
      precisions.push(precisionAtK(recommended, relevant, k));
      recalls.push(recallAtK(recommended, relevant, k));
      ndcgs.push(ndcgAtK(recommended, relevant, k));
      f1s.push(f1AtK(recommended, relevant, k));
    }

    const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    metrics.precision_at_k[k] = avg(precisions);
    metrics.recall_at_k[k] = avg(recalls);
    metrics.ndcg_at_k[k] = avg(ndcgs);
    metrics.f1_at_k[k] = avg(f1s);
  }

  // Coverage
  metrics.coverage = catalogCoverage(
    input.testUsers.map(u => u.recommended),
    input.totalCatalogSize
  );

  // Diversity (avg across users)
  const diversities = input.testUsers.map(u =>
    intralistDiversity(u.recommended.slice(0, 10), input.categoryMap)
  );
  metrics.diversity = diversities.reduce((a, b) => a + b, 0) / (diversities.length || 1);

  // Novelty
  const novelties = input.testUsers.map(u =>
    novelty(u.recommended.slice(0, 10), input.popularityMap, input.totalInteractions)
  );
  metrics.novelty = novelties.reduce((a, b) => a + b, 0) / (novelties.length || 1);

  return metrics;
}

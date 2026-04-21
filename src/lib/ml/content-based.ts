import { computeTFIDF, cosineSimilarity, topK } from './utils';
import { Product, RecommendationResult, ContentResult } from '@/types';

// ─── Feature Extraction ───────────────────────────────────────────────────────

const CATEGORIES = [
  'Electronics', 'Clothing', 'Books', 'Sports', 'Beauty',
  'Home & Garden', 'Automotive', 'Toys', 'Food', 'Health',
];

const PRICE_BUCKETS = [
  [0, 25], [25, 50], [50, 100], [100, 250],
  [250, 500], [500, 1000], [1000, Infinity],
];

function oneHotCategory(category: string): number[] {
  return CATEGORIES.map(c => (c.toLowerCase() === category.toLowerCase() ? 1 : 0));
}

function oneHotPriceBucket(price: number): number[] {
  return PRICE_BUCKETS.map(([min, max]) => (price >= min && price < max ? 1 : 0));
}

function ratingFeature(rating: number): number[] {
  // Normalize to [0,1]
  return [rating / 5.0];
}

// ─── Product Feature Vectors ─────────────────────────────────────────────────

export interface ProductFeatureConfig {
  categoryWeight: number;
  priceWeight: number;
  ratingWeight: number;
  tfidfWeight: number;
  tagsWeight: number;
}

const DEFAULT_WEIGHTS: ProductFeatureConfig = {
  categoryWeight: 2.0,
  priceWeight: 1.0,
  ratingWeight: 0.5,
  tfidfWeight: 1.5,
  tagsWeight: 2.0,
};

export function extractProductFeatures(
  products: Product[],
  config: ProductFeatureConfig = DEFAULT_WEIGHTS
): { features: number[][]; productIds: string[] } {
  const descriptions = products.map(p =>
    `${p.name} ${p.description} ${p.subcategory} ${p.tags.join(' ')}`
  );
  const { vectors: tfidfVectors } = computeTFIDF(descriptions);

  const features = products.map((product, i) => {
    const catVec = oneHotCategory(product.category).map(v => v * config.categoryWeight);
    const priceVec = oneHotPriceBucket(product.price).map(v => v * config.priceWeight);
    const ratingVec = ratingFeature(product.rating).map(v => v * config.ratingWeight);
    const tfidfVec = tfidfVectors[i].map(v => v * config.tfidfWeight);

    // Tag multi-hot (top 50 tags across all products)
    const allTags = [...new Set(products.flatMap(p => p.tags))].slice(0, 50);
    const tagVec = allTags.map(t =>
      (product.tags.includes(t) ? 1 : 0) * config.tagsWeight
    );

    return [...catVec, ...priceVec, ...ratingVec, ...tfidfVec, ...tagVec];
  });

  return { features, productIds: products.map(p => p.id) };
}

// ─── Product Similarity Matrix ────────────────────────────────────────────────

export function computeProductSimilarities(
  features: number[][],
  productIds: string[]
): Record<string, Array<{ product_id: string; similarity: number }>> {
  const result: Record<string, Array<{ product_id: string; similarity: number }>> = {};

  for (let i = 0; i < features.length; i++) {
    const similarities: Array<{ product_id: string; similarity: number; score: number }> = [];
    for (let j = 0; j < features.length; j++) {
      if (i === j) continue;
      const sim = cosineSimilarity(features[i], features[j]);
      if (sim > 0.1) {
        similarities.push({ product_id: productIds[j], similarity: sim, score: sim });
      }
    }
    result[productIds[i]] = topK(similarities, 20)
      .map(({ product_id, similarity }) => ({ product_id, similarity }));
  }

  return result;
}

// ─── Content-Based Recommendations ───────────────────────────────────────────

export function contentBasedFilter(
  userHistory: string[], // product IDs the user interacted with
  similarityMatrix: Record<string, Array<{ product_id: string; similarity: number }>>,
  interactionWeights: Record<string, number>, // productId -> weight
  k = 20
): ContentResult {
  if (userHistory.length === 0) {
    return { recommendations: [], feature_weights: DEFAULT_WEIGHTS as unknown as Record<string, number> };
  }

  const candidateScores: Record<string, number> = {};

  for (const productId of userHistory) {
    const weight = interactionWeights[productId] || 1;
    const similars = similarityMatrix[productId] || [];

    for (const { product_id, similarity } of similars) {
      if (userHistory.includes(product_id)) continue;
      candidateScores[product_id] = (candidateScores[product_id] || 0) + similarity * weight;
    }
  }

  // Normalize by number of seed items
  const n = userHistory.length;
  const recommendations: RecommendationResult[] = Object.entries(candidateScores)
    .map(([product_id, score]) => ({
      product_id,
      score: score / n,
      reason: 'Similar to items you viewed',
      strategy: 'content' as const,
    }))
    .filter(r => r.score > 0);

  return {
    recommendations: topK(recommendations, k),
    feature_weights: {
      category: DEFAULT_WEIGHTS.categoryWeight,
      price: DEFAULT_WEIGHTS.priceWeight,
      rating: DEFAULT_WEIGHTS.ratingWeight,
      description: DEFAULT_WEIGHTS.tfidfWeight,
      tags: DEFAULT_WEIGHTS.tagsWeight,
    },
  };
}

import {
  cosineSimilarity,
  sparseToDenseVectors,
  topK,
  type SparseMatrix,
} from './utils';
import { RecommendationResult, CollaborativeResult } from '@/types';

// ─── Build User-Item Matrix ───────────────────────────────────────────────────

export function buildUserItemMatrix(
  interactions: Array<{ user_id: string; product_id: string; weight: number }>
): SparseMatrix {
  const matrix: SparseMatrix = {};
  for (const { user_id, product_id, weight } of interactions) {
    if (!matrix[user_id]) matrix[user_id] = {};
    // Accumulate weights (user may have multiple interactions with same product)
    matrix[user_id][product_id] = (matrix[user_id][product_id] || 0) + weight;
  }
  // Normalize each user's vector to [0, 1]
  for (const uid of Object.keys(matrix)) {
    const maxW = Math.max(...Object.values(matrix[uid]));
    if (maxW > 0) {
      for (const pid of Object.keys(matrix[uid])) {
        matrix[uid][pid] /= maxW;
      }
    }
  }
  return matrix;
}

// ─── User Similarity ─────────────────────────────────────────────────────────

export function computeUserSimilarities(
  matrix: SparseMatrix,
  targetUserId: string,
  topN = 20
): Array<{ user_id: string; similarity: number }> {
  const targetVec = matrix[targetUserId];
  if (!targetVec) return [];

  const allItems = [...new Set(Object.values(matrix).flatMap(Object.keys))];
  const similarities: Array<{ user_id: string; similarity: number }> = [];

  for (const userId of Object.keys(matrix)) {
    if (userId === targetUserId) continue;
    const [a, b] = sparseToDenseVectors(targetVec, matrix[userId], allItems);
    const sim = cosineSimilarity(a, b);
    if (sim > 0) similarities.push({ user_id: userId, similarity: sim });
  }

  return topK(similarities.map(s => ({ ...s, score: s.similarity })), topN)
    .map(({ user_id, similarity }) => ({ user_id, similarity }));
}

// ─── Collaborative Recommendations ───────────────────────────────────────────

export function collaborativeFilter(
  matrix: SparseMatrix,
  targetUserId: string,
  k = 20,
  topNUsers = 15
): CollaborativeResult {
  const targetItems = matrix[targetUserId] ? Object.keys(matrix[targetUserId]) : [];
  const similarUsers = computeUserSimilarities(matrix, targetUserId, topNUsers);

  if (similarUsers.length === 0) {
    return {
      recommendations: [],
      similar_users: [],
      matrix_coverage: 0,
    };
  }

  // Weighted sum of scores from similar users for unseen items
  const candidateScores: Record<string, { score: number; weight: number }> = {};

  for (const { user_id, similarity } of similarUsers) {
    const userItems = matrix[user_id] || {};
    for (const [productId, rating] of Object.entries(userItems)) {
      // Only recommend items user hasn't interacted with
      if (targetItems.includes(productId)) continue;
      if (!candidateScores[productId]) {
        candidateScores[productId] = { score: 0, weight: 0 };
      }
      candidateScores[productId].score += similarity * rating;
      candidateScores[productId].weight += similarity;
    }
  }

  // Normalize scores
  const recommendations: RecommendationResult[] = Object.entries(candidateScores)
    .map(([product_id, { score, weight }]) => ({
      product_id,
      score: weight > 0 ? score / weight : 0,
      reason: 'Users with similar taste enjoyed this',
      strategy: 'collaborative' as const,
    }))
    .filter(r => r.score > 0);

  const totalUsers = Object.keys(matrix).length;
  const matrixCoverage = totalUsers > 0 ? Object.keys(matrix).length / totalUsers : 0;

  return {
    recommendations: topK(recommendations, k),
    similar_users: similarUsers,
    matrix_coverage: matrixCoverage,
  };
}

// ─── Item-Based Collaborative Filtering ──────────────────────────────────────

export function buildItemSimilarityMatrix(
  matrix: SparseMatrix
): SparseMatrix {
  // Transpose: item -> user ratings
  const itemMatrix: SparseMatrix = {};
  for (const [userId, items] of Object.entries(matrix)) {
    for (const [productId, rating] of Object.entries(items)) {
      if (!itemMatrix[productId]) itemMatrix[productId] = {};
      itemMatrix[productId][userId] = rating;
    }
  }

  const itemIds = Object.keys(itemMatrix);
  const allUsers = [...new Set(Object.values(itemMatrix).flatMap(Object.keys))];
  const similarities: SparseMatrix = {};

  for (let i = 0; i < itemIds.length; i++) {
    const idA = itemIds[i];
    similarities[idA] = {};
    for (let j = i + 1; j < itemIds.length; j++) {
      const idB = itemIds[j];
      const [a, b] = sparseToDenseVectors(itemMatrix[idA], itemMatrix[idB], allUsers);
      const sim = cosineSimilarity(a, b);
      if (sim > 0.1) {
        similarities[idA][idB] = sim;
        if (!similarities[idB]) similarities[idB] = {};
        similarities[idB][idA] = sim;
      }
    }
  }

  return similarities;
}

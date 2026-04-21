// ─── Vector Math ─────────────────────────────────────────────────────────────

export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    magA += vecA[i] * vecA[i];
    magB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

export function dotProduct(a: number[], b: number[]): number {
  return a.reduce((sum, v, i) => sum + v * (b[i] ?? 0), 0);
}

export function magnitude(v: number[]): number {
  return Math.sqrt(v.reduce((s, x) => s + x * x, 0));
}

export function normalize(v: number[]): number[] {
  const mag = magnitude(v);
  return mag === 0 ? v : v.map(x => x / mag);
}

// ─── TF-IDF ──────────────────────────────────────────────────────────────────

export function tokenize(text: string): string[] {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(t => t.length > 2 && !STOP_WORDS.has(t));
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
  'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his',
  'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'its',
  'with', 'from', 'that', 'this', 'they', 'will', 'have', 'been', 'more',
  'very', 'when', 'come', 'here', 'just', 'like', 'long', 'make', 'many',
]);

export function computeTFIDF(
  documents: string[]
): { vocab: string[]; vectors: number[][] } {
  const tokenizedDocs = documents.map(tokenize);
  const vocab = [...new Set(tokenizedDocs.flat())];

  // IDF
  const idf = vocab.map(term => {
    const docCount = tokenizedDocs.filter(d => d.includes(term)).length;
    return Math.log((documents.length + 1) / (docCount + 1)) + 1;
  });

  // TF-IDF vectors
  const vectors = tokenizedDocs.map(tokens => {
    const tf: Record<string, number> = {};
    tokens.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
    const maxTF = Math.max(...Object.values(tf), 1);
    return vocab.map((term, i) => ((tf[term] || 0) / maxTF) * idf[i]);
  });

  return { vocab, vectors };
}

// ─── Scoring ─────────────────────────────────────────────────────────────────

export function popularityScore(viewCount: number, purchaseCount: number, rating: number): number {
  const recencyDecay = 1; // simplified
  return (viewCount * 1 + purchaseCount * 5 + rating * 10) * recencyDecay;
}

export function recencyScore(timestamp: string, halfLifeDays = 30): number {
  const ageMs = Date.now() - new Date(timestamp).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  return Math.exp(-0.693 * ageDays / halfLifeDays); // exponential decay
}

// ─── Interaction Weights ─────────────────────────────────────────────────────

export const INTERACTION_WEIGHTS: Record<string, number> = {
  view: 1.0,
  wishlist: 2.0,
  cart: 3.0,
  purchase: 5.0,
  rating: 4.0, // will be multiplied by actual rating / max_rating
};

export function computeInteractionWeight(
  type: string,
  rating?: number
): number {
  if (type === 'rating' && rating !== undefined) {
    return (rating / 5) * INTERACTION_WEIGHTS.rating * 2;
  }
  return INTERACTION_WEIGHTS[type] ?? 1.0;
}

// ─── Matrix Utils ─────────────────────────────────────────────────────────────

export type SparseMatrix = Record<string, Record<string, number>>;

export function getCommonItems(
  matrixA: Record<string, number>,
  matrixB: Record<string, number>
): string[] {
  return Object.keys(matrixA).filter(k => k in matrixB);
}

export function sparseToDenseVectors(
  userA: Record<string, number>,
  userB: Record<string, number>,
  allItems: string[]
): [number[], number[]] {
  const a = allItems.map(id => userA[id] ?? 0);
  const b = allItems.map(id => userB[id] ?? 0);
  return [a, b];
}

// ─── Top-K Selection ─────────────────────────────────────────────────────────

export function topK<T extends { score: number }>(items: T[], k: number): T[] {
  return [...items].sort((a, b) => b.score - a.score).slice(0, k);
}

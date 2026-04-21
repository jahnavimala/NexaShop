// ─── Core Types ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  preferences: UserPreferences;
  created_at: string;
}

export interface UserPreferences {
  categories?: string[];
  price_range?: { min: number; max: number };
  brands?: string[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  original_price?: number;
  category: string;
  subcategory: string;
  tags: string[];
  image_url: string;
  images?: string[];
  rating: number;
  review_count: number;
  stock: number;
  brand: string;
  features: Record<string, string | number | boolean>;
  created_at: string;
  // Computed fields
  discount_pct?: number;
  score?: number;
  recommendation_reason?: string;
}

export type InteractionType = 'view' | 'wishlist' | 'cart' | 'purchase' | 'rating' | 'search';

export interface Interaction {
  id: string;
  user_id: string;
  product_id: string;
  interaction_type: InteractionType;
  rating?: number;
  weight: number;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

// ─── ML Types ────────────────────────────────────────────────────────────────

export type UserItemMatrix = Record<string, Record<string, number>>;

export interface RecommendationResult {
  product_id: string;
  score: number;
  reason: string;
  strategy: 'collaborative' | 'content' | 'hybrid' | 'trending' | 'cold-start';
}

export interface CollaborativeResult {
  recommendations: RecommendationResult[];
  similar_users: Array<{ user_id: string; similarity: number }>;
  matrix_coverage: number;
}

export interface ContentResult {
  recommendations: RecommendationResult[];
  feature_weights: Record<string, number>;
}

export interface HybridResult {
  recommendations: RecommendationResult[];
  collaborative_weight: number;
  content_weight: number;
  strategy_breakdown: Array<{
    product_id: string;
    collab_score: number;
    content_score: number;
    popularity_score: number;
    final_score: number;
  }>;
}

// ─── Metrics Types ────────────────────────────────────────────────────────────

export interface EvaluationMetrics {
  precision_at_k: Record<number, number>;
  recall_at_k: Record<number, number>;
  ndcg_at_k: Record<number, number>;
  f1_at_k: Record<number, number>;
  coverage: number;
  diversity: number;
  novelty: number;
  total_interactions: number;
  unique_users: number;
  unique_products: number;
}

export interface ABTest {
  id: string;
  name: string;
  strategy_a: string;
  strategy_b: string;
  metrics_a: EvaluationMetrics;
  metrics_b: EvaluationMetrics;
  winner?: 'A' | 'B' | 'tie';
}

// ─── API Types ────────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface ProductFilters {
  category?: string;
  subcategory?: string;
  min_price?: number;
  max_price?: number;
  min_rating?: number;
  tags?: string[];
  search?: string;
  sort?: 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'popular';
  page?: number;
  per_page?: number;
}

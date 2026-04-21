# 🧠 NexaShop — AI-Powered E-commerce Recommendation System

A production-grade, full-stack e-commerce platform with a real hybrid ML recommendation engine.  
Built to demonstrate **Collaborative Filtering**, **Content-Based Filtering**, and a **Hybrid Scoring System** with live evaluation metrics.

---

## 🏆 Resume-Ready Achievements

- Built **hybrid recommendation system** combining collaborative + content-based filtering with weighted fusion (0.55 / 0.35 / 0.10 split)
- Designed **user-item interaction pipeline** tracking views, cart adds, purchases, ratings, and wishlists in real-time
- Evaluated model with **Precision@K**, **Recall@K**, **NDCG@K**, coverage, diversity, and novelty metrics
- Implemented **Maximal Marginal Relevance (MMR)** for recommendation diversity
- Solved the **cold-start problem** with popularity + recency-weighted fallback recommendations
- Built **temporal train/test split** evaluation (80/20 time-ordered) for unbiased offline evaluation
- Deployed full-stack Next.js 14 app on Vercel with Supabase PostgreSQL backend

---

## ✨ Features

### 🛍 E-Commerce
- Product listing with search, filtering, sorting, and pagination
- Product detail pages with specifications
- Shopping cart with persistent state
- User authentication (JWT + HTTP-only cookies)

### 🧠 ML Recommendation Engine

| Strategy | Description |
|----------|-------------|
| **Collaborative Filtering** | User-item matrix + cosine similarity to find taste-similar users |
| **Content-Based Filtering** | TF-IDF on descriptions + category one-hot + price buckets + tag multi-hot |
| **Hybrid (MMR)** | Weighted fusion with Maximal Marginal Relevance for diverse, accurate recs |
| **Trending** | Interaction velocity scoring over configurable time windows |
| **Cold Start** | Popularity × recency decay for new users with <3 interactions |

### 📊 Evaluation Dashboard
- Precision@K, Recall@K, NDCG@K, F1@K for K ∈ {5, 10, 20}
- Coverage, diversity, novelty metrics
- Strategy comparison radar chart
- Built-in A/B test: Hybrid vs Collaborative
- Interaction breakdown charts (recharts)
- Temporal train/test split evaluation

### ⚡ Real-Time
- Every click/cart/purchase instantly tracked → immediately influences recommendations
- Sub-100ms recommendation inference (precomputed-style in-memory ML)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS, custom CSS variables, Syne + Inter fonts |
| Charts | Recharts |
| Backend | Next.js API Routes (serverless) |
| Database | Supabase (PostgreSQL) |
| Auth | JWT + bcryptjs + HTTP-only cookies |
| ML | Pure TypeScript (no Python needed!) — TF-IDF, Cosine Similarity, MMR |
| Deployment | Vercel |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd ecommerce-recommendation-system
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) → New Project
2. Go to **SQL Editor** → paste contents of `supabase-schema.sql` → Run
3. Copy your project URL and API keys from **Settings → API**

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
JWT_SECRET=your-super-secret-key-at-least-32-chars
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Seed Demo Data

Click **"Seed Demo Data"** on the homepage, or:

```bash
curl -X POST http://localhost:3000/api/seed
```

This seeds:
- **50 realistic products** across 10 categories
- **5 demo users** with taste personas
- **Synthetic interaction data** for ML training

**Demo credentials:**
| Email | Password |
|-------|----------|
| alex@demo.com | demo123 |
| sarah@demo.com | demo123 |
| marcus@demo.com | demo123 |

---

## 🌐 Deploy to Vercel

### One-Command Deploy

```bash
npm install -g vercel
vercel
```

### Via Vercel Dashboard

1. Push to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add environment variables in Vercel Dashboard → Settings → Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `JWT_SECRET`
4. Deploy 🚀

---

## 🔬 How the ML Works

### Interaction Weights

| Action | Weight |
|--------|--------|
| View | 1.0 |
| Wishlist | 2.0 |
| Cart | 3.0 |
| Purchase | 5.0 |
| Rating (5★) | 8.0 |

### Collaborative Filtering

```
1. Build user-item matrix: users × products → weight scores (normalized 0–1)
2. For target user: compute cosine similarity against all other users
3. Take top-N most similar users (N=15)
4. Weighted average of their unseen product scores → recommendations
```

### Content-Based Filtering

```
Feature vector = [
  category one-hot × 2.0,      # 10 dims
  price bucket one-hot × 1.0,   # 7 dims
  rating normalized × 0.5,      # 1 dim
  TF-IDF (description) × 1.5,   # V dims
  tag multi-hot × 2.0           # 50 dims
]

Similarity = cosine(product_i, product_j)
Score = Σ (user_weight[seen_product] × similarity[seen_product, candidate])
```

### Hybrid Fusion

```
final_score = 
  0.55 × collaborative_score +
  0.35 × content_score +
  0.07 × popularity_score +
  0.03 × recency_score

Then: MMR re-ranking for diversity
final_mmr = (1-λ) × relevance - λ × max_category_similarity_to_selected
```

### Evaluation (Temporal Split)

```
1. Sort all interactions by time
2. 80% earliest → training set
3. 20% latest → test set (ground truth = purchases + cart in test)
4. For each test user: recommend K items using training data only
5. Measure Precision@K, Recall@K, NDCG@K
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Home + hero + recs
│   ├── products/
│   │   ├── page.tsx                # Product listing
│   │   └── [id]/page.tsx           # Product detail
│   ├── cart/page.tsx               # Shopping cart
│   ├── analytics/page.tsx          # ML metrics dashboard
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── api/
│       ├── auth/{login,register,me}/route.ts
│       ├── products/route.ts
│       ├── products/[id]/route.ts
│       ├── interactions/route.ts
│       ├── recommendations/
│       │   ├── hybrid/route.ts       # 🏆 Main engine
│       │   ├── collaborative/route.ts
│       │   ├── content/route.ts
│       │   └── trending/route.ts
│       ├── metrics/route.ts          # Offline evaluation
│       └── seed/route.ts
├── components/
│   ├── layout/Navbar.tsx
│   ├── products/ProductCard.tsx
│   └── recommendations/RecommendationSection.tsx
├── lib/
│   ├── supabase.ts
│   ├── auth.ts
│   ├── ml/
│   │   ├── utils.ts                  # Cosine sim, TF-IDF, scoring
│   │   ├── collaborative.ts          # User-item matrix, CF
│   │   ├── content-based.ts          # Feature extraction, CB
│   │   ├── hybrid.ts                 # Hybrid + MMR
│   │   └── metrics.ts                # Precision/Recall/NDCG
│   └── data/seed-data.ts             # 50 products + synthetic data
└── types/index.ts
```

---

## 🎯 What Makes This Special

1. **Real ML, not fake** — actual cosine similarity, TF-IDF, matrix factorization logic
2. **Real interaction tracking** — every user action updates the ML model
3. **Production patterns** — temporal splits, MMR diversity, cold-start handling
4. **Evaluatable** — live Precision@K and NDCG@K dashboard you can show interviewers
5. **Beautiful UI** — not another Bootstrap demo; custom design system with animations
6. **Fully deployed** — Vercel + Supabase in minutes

---

## 📝 License

MIT — use freely for portfolio projects and interviews.

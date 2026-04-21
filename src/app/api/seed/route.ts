export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';
import { SEED_PRODUCTS, generateSeedInteractions } from '@/lib/data/seed-data';
import { hashPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  // Only allow in development
  if (process.env.NODE_ENV === 'production') {
    const { secret } = await req.json().catch(() => ({ secret: '' }));
    if (secret !== process.env.SEED_SECRET) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  try {
    const supabase = getAdminClient();

    // Seed products
    const { data: products, error: prodErr } = await supabase
      .from('products')
      .upsert(SEED_PRODUCTS.map(p => ({
        ...p,
        discount_pct: p.original_price ? Math.round((1 - p.price / p.original_price) * 100) : 0,
        view_count: Math.floor(Math.random() * 10000) + 100,
        purchase_count: Math.floor(Math.random() * 500) + 10,
      })), { onConflict: 'name' })
      .select('id');

    if (prodErr) throw prodErr;

    // Seed demo users
    const demoUsers = [
      { name: 'Alex Chen', email: 'alex@demo.com', password: 'demo123' },
      { name: 'Sarah Kim', email: 'sarah@demo.com', password: 'demo123' },
      { name: 'Marcus Johnson', email: 'marcus@demo.com', password: 'demo123' },
      { name: 'Emma Wilson', email: 'emma@demo.com', password: 'demo123' },
      { name: 'David Park', email: 'david@demo.com', password: 'demo123' },
    ];

    const hashedUsers = await Promise.all(
      demoUsers.map(async u => ({ ...u, password_hash: await hashPassword(u.password), preferences: {} }))
    );

    const { data: users, error: userErr } = await supabase
      .from('users')
      .upsert(hashedUsers.map(({ password, ...u }) => u), { onConflict: 'email' })
      .select('id');

    if (userErr) throw userErr;

    // Generate synthetic interactions
    const productIds = (products || []).map(p => p.id);
    const userIds = (users || []).map(u => u.id);

    const interactions = generateSeedInteractions(userIds, productIds);

    // Insert in batches to avoid payload limits
    const batchSize = 100;
    for (let i = 0; i < interactions.length; i += batchSize) {
      const batch = interactions.slice(i, i + batchSize);
      await supabase.from('interactions').insert(batch.map(item => ({
        user_id: item.user_id,
        product_id: item.product_id,
        interaction_type: item.interaction_type,
        weight: item.weight,
        rating: item.rating ?? null,
        metadata: {},
        timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      })));
    }

    return NextResponse.json({
      message: 'Database seeded successfully',
      data: {
        products: productIds.length,
        users: userIds.length,
        interactions: interactions.length,
        demo_credentials: demoUsers.map(u => ({ email: u.email, password: u.password })),
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

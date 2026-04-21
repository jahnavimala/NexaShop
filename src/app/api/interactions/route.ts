export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';
import { computeInteractionWeight } from '@/lib/ml/utils';

export async function POST(req: NextRequest) {
  try {
    const auth = getUserFromRequest(req);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { product_id, interaction_type, rating, metadata } = await req.json();
    if (!product_id || !interaction_type) {
      return NextResponse.json({ error: 'product_id and interaction_type are required' }, { status: 400 });
    }

    const weight = computeInteractionWeight(interaction_type, rating);
    const supabase = getAdminClient();

    const { data, error } = await supabase
      .from('interactions')
      .insert({
        user_id: auth.userId,
        product_id,
        interaction_type,
        rating: rating ?? null,
        weight,
        metadata: metadata ?? {},
      })
      .select()
      .single();

    if (error) throw error;

    // Update product stats
    if (interaction_type === 'view') {
      await supabase.rpc('increment_product_views', { product_id });
    } else if (interaction_type === 'purchase') {
      await supabase.rpc('increment_product_purchases', { product_id });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to track interaction' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const auth = getUserFromRequest(req);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('interactions')
      .select('*, products(id, name, image_url, price, category)')
      .eq('user_id', auth.userId)
      .order('timestamp', { ascending: false })
      .limit(100);

    if (error) throw error;
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch interactions' }, { status: 500 });
  }
}

import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { product_id } = body;

    if (!product_id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // Verify product belongs to user
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, vendor_id')
      .eq('id', product_id)
      .eq('vendor_id', user.id)
      .maybeSingle(); // Use maybeSingle() to handle no rows gracefully

    if (productError) {
      return NextResponse.json({ error: 'Error checking product' }, { status: 500 });
    }

    if (!product) {
      return NextResponse.json({ error: 'Product not found or unauthorized' }, { status: 404 });
    }

    // Check if short URL already exists for this product
    const { data: existingShortUrl } = await supabase
      .from('short_urls')
      .select('*')
      .eq('product_id', product_id)
      .maybeSingle(); // Use maybeSingle() to handle no rows gracefully

    if (existingShortUrl) {
      const shortUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/c/${existingShortUrl.short_code}`;
      return NextResponse.json({ 
        short_code: existingShortUrl.short_code,
        short_url: shortUrl,
        id: existingShortUrl.id
      });
    }

    // Generate short code
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let shortCode = '';
    
    // Generate unique code
    let attempts = 0;
    let isUnique = false;
    
    while (!isUnique && attempts < 20) {
      shortCode = '';
      for (let i = 0; i < 6; i++) {
        shortCode += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      
      // Check if code exists
      const { data: existing } = await supabase
        .from('short_urls')
        .select('short_code')
        .eq('short_code', shortCode)
        .maybeSingle(); // Use maybeSingle() to handle no rows gracefully
      
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new Error('Failed to generate unique short code');
    }

    const originalUrl = `/checkout/${product_id}`;
    const { data: newShortUrl, error: insertError } = await supabase
      .from('short_urls')
      .insert({
        product_id,
        short_code: shortCode,
        original_url: originalUrl,
        vendor_id: user.id,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    const shortUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/c/${shortCode}`;
    return NextResponse.json({ 
      short_code: shortCode,
      short_url: shortUrl,
      id: newShortUrl.id
    });
  } catch (error: any) {
    console.error('Error creating short URL:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create short URL' },
      { status: 500 }
    );
  }
}


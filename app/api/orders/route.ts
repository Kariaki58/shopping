import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { calculateDailyCharge } from '@/lib/utils/wallet';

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

    // Validate order data
    const { customer_name, customer_phone, customer_email, items, total_amount, notes } = body;

    if (!customer_name || !customer_phone || !items || !total_amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        vendor_id: user.id,
        customer_name,
        customer_phone,
        customer_email: customer_email || null,
        items,
        total_amount,
        notes: notes || null,
        status: 'pending',
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Track sale in analytics
    await supabase.from('analytics').insert({
      vendor_id: user.id,
      event_type: 'sale',
      metadata: { order_id: order.id, total_amount },
    });

    // Update wallet and calculate charges
    const today = new Date().toISOString().split('T')[0];
    
    // Get or create daily sales record
    const { data: dailySales } = await supabase
      .from('daily_sales')
      .select('*')
      .eq('vendor_id', user.id)
      .eq('date', today)
      .single();

    let newSalesCount = 1;
    let newTotalRevenue = total_amount;

    if (dailySales) {
      newSalesCount = dailySales.sales_count + 1;
      newTotalRevenue = dailySales.total_revenue + total_amount;
    } else {
      await supabase.from('daily_sales').insert({
        vendor_id: user.id,
        date: today,
        sales_count: 1,
        total_revenue: total_amount,
        charges_applied: 0,
      });
    }

    // Calculate new charge based on updated sales count
    const newCharge = calculateDailyCharge(newSalesCount);
    const previousCharge = dailySales?.charges_applied || 0;
    const chargeDifference = newCharge - previousCharge;

    // Update daily sales
    if (dailySales) {
      await supabase
        .from('daily_sales')
        .update({
          sales_count: newSalesCount,
          total_revenue: newTotalRevenue,
          charges_applied: newCharge,
        })
        .eq('id', dailySales.id);
    }

    // Update wallet
    const { data: wallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('vendor_id', user.id)
      .single();

    if (wallet) {
      const newBalance = wallet.balance + total_amount - chargeDifference;
      const newTotalEarnings = wallet.total_earnings + total_amount;
      const newTotalCharges = wallet.total_charges + chargeDifference;

      await supabase
        .from('wallets')
        .update({
          balance: Math.max(0, newBalance),
          total_earnings: newTotalEarnings,
          total_charges: newTotalCharges,
        })
        .eq('id', wallet.id);

      // Create wallet transactions
      if (total_amount > 0) {
        await supabase.from('wallet_transactions').insert({
          wallet_id: wallet.id,
          type: 'credit',
          amount: total_amount,
          description: `Order #${order.id.substring(0, 8)}`,
          order_id: order.id,
        });
      }

      if (chargeDifference > 0) {
        await supabase.from('wallet_transactions').insert({
          wallet_id: wallet.id,
          type: 'debit',
          amount: chargeDifference,
          description: `Platform charge (${newSalesCount} sales today)`,
        });
      }
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create order' },
      { status: 500 }
    );
  }
}


import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { calculateDailyCharge } from '@/lib/utils/wallet';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate order data
    const { vendor_id, customer_name, customer_phone, customer_email, customer_state, customer_city, customer_address, items, total_amount, notes } = body;

    if (!vendor_id || !customer_name || !customer_phone || !items || !total_amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify vendor exists
    const { data: vendor, error: vendorError } = await supabase
      .from('vendors')
      .select('user_id')
      .eq('user_id', vendor_id)
      .single();

    if (vendorError || !vendor) {
      return NextResponse.json({ error: 'Invalid vendor' }, { status: 400 });
    }

    // Create order (public endpoint - no auth required)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        vendor_id: vendor_id,
        customer_name,
        customer_phone,
        customer_email: customer_email || null,
        customer_state: customer_state || null,
        customer_city: customer_city || null,
        customer_address: customer_address || null,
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
      vendor_id: vendor_id,
      event_type: 'sale',
      metadata: { order_id: order.id, total_amount },
    });

    // Update wallet and calculate charges
    const today = new Date().toISOString().split('T')[0];
    
    // Get or create daily sales record
    const { data: dailySales } = await supabase
      .from('daily_sales')
      .select('*')
      .eq('vendor_id', vendor_id)
      .eq('date', today)
      .single();

    let newSalesCount = 1;
    let newTotalRevenue = total_amount;

    if (dailySales) {
      newSalesCount = dailySales.sales_count + 1;
      newTotalRevenue = parseFloat(dailySales.total_revenue.toString()) + total_amount;
      
      await supabase
        .from('daily_sales')
        .update({
          sales_count: newSalesCount,
          total_revenue: newTotalRevenue,
        })
        .eq('id', dailySales.id);
    } else {
      await supabase.from('daily_sales').insert({
        vendor_id: vendor_id,
        date: today,
        sales_count: 1,
        total_revenue: total_amount,
      });
    }

    // Calculate charges
    const previousCharge = dailySales ? calculateDailyCharge(dailySales.sales_count - 1) : 0;
    const newCharge = calculateDailyCharge(newSalesCount);
    const chargeDifference = newCharge - previousCharge;

    // Update wallet
    const { data: wallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('vendor_id', vendor_id)
      .single();

    if (wallet) {
      const newBalance = parseFloat(wallet.balance.toString()) + total_amount - chargeDifference;
      const newTotalEarnings = parseFloat(wallet.total_earnings.toString()) + total_amount;
      const newTotalCharges = parseFloat(wallet.total_charges.toString()) + chargeDifference;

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


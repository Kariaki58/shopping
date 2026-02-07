import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Package, ShoppingCart, TrendingUp, Wallet, Eye, MousePointerClick } from 'lucide-react';
import { format } from 'date-fns';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Get vendor data
  const { data: vendor } = await supabase
    .from('vendors')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (!vendor) {
    redirect('/auth/login');
  }

  // Get stats
  const { count: productsCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('vendor_id', user.id)
    .eq('is_active', true);

  const { count: ordersCount } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('vendor_id', user.id);

  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('vendor_id', user.id)
    .single();

  // Get today's analytics
  const today = format(new Date(), 'yyyy-MM-dd');
  const { count: visitsCount } = await supabase
    .from('analytics')
    .select('*', { count: 'exact', head: true })
    .eq('vendor_id', user.id)
    .eq('event_type', 'visit')
    .gte('created_at', `${today}T00:00:00`);

  const { count: clicksCount } = await supabase
    .from('analytics')
    .select('*', { count: 'exact', head: true })
    .eq('vendor_id', user.id)
    .eq('event_type', 'click')
    .gte('created_at', `${today}T00:00:00`);

  // Get recent orders
  const { data: recentOrders } = await supabase
    .from('orders')
    .select('*')
    .eq('vendor_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5);

  const shareableLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/v/${vendor.slug}`;
  const whatsappLink = `https://wa.me/${vendor.whatsapp_number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Check out my products: ${shareableLink}`)}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {vendor.business_name}!</h1>
        <p className="mt-2 text-gray-600">Here's what's happening with your store today.</p>
      </div>

      {/* Shareable Link Card - Mobile optimized */}
      <div className="rounded-xl bg-indigo-50 p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold text-indigo-900 mb-3">Your Shareable Link</h2>
        <div className="flex flex-col gap-3">
          <div className="flex-1">
            <input
              type="text"
              readOnly
              value={shareableLink}
              className="w-full rounded-lg border border-indigo-300 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none"
            />
          </div>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg bg-green-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-green-700 active:scale-95 transition-transform shadow-md"
          >
            Share on WhatsApp
          </a>
        </div>
      </div>

      {/* Stats Grid - Mobile: 2 columns, Desktop: 4 columns */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <Package className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Products</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{productsCount || 0}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Orders</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{ordersCount || 0}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <Wallet className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Balance</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">₦{wallet?.balance?.toLocaleString() || '0'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Visits</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{visitsCount || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders - Mobile optimized */}
      <div className="rounded-xl bg-white shadow-sm">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Orders</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {recentOrders && recentOrders.length > 0 ? (
            recentOrders.map((order) => (
              <Link
                key={order.id}
                href="/dashboard/orders"
                className="block px-4 sm:px-6 py-3 sm:py-4 active:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{order.customer_name}</p>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{order.customer_phone}</p>
                  </div>
                  <div className="text-right ml-3">
                    <p className="text-sm font-bold text-gray-900">₦{order.total_amount.toLocaleString()}</p>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold mt-1 ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="px-4 sm:px-6 py-8 sm:py-12 text-center text-gray-500">
              <p className="text-sm sm:text-base">No orders yet.</p>
              <p className="text-xs sm:text-sm mt-1">Share your link to start receiving orders!</p>
            </div>
          )}
        </div>
        {recentOrders && recentOrders.length > 0 && (
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200">
            <Link
              href="/dashboard/orders"
              className="block text-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 active:scale-95 transition-transform"
            >
              View all orders →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}


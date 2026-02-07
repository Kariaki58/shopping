import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { format, subDays } from 'date-fns';
import { Eye, MousePointerClick, ShoppingCart, TrendingUp } from 'lucide-react';

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Get analytics for last 30 days
  const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd');

  const { count: totalVisits } = await supabase
    .from('analytics')
    .select('*', { count: 'exact', head: true })
    .eq('vendor_id', user.id)
    .eq('event_type', 'visit')
    .gte('created_at', `${thirtyDaysAgo}T00:00:00`);

  const { count: totalClicks } = await supabase
    .from('analytics')
    .select('*', { count: 'exact', head: true })
    .eq('vendor_id', user.id)
    .eq('event_type', 'click')
    .gte('created_at', `${thirtyDaysAgo}T00:00:00`);

  const { count: totalSales } = await supabase
    .from('analytics')
    .select('*', { count: 'exact', head: true })
    .eq('vendor_id', user.id)
    .eq('event_type', 'sale')
    .gte('created_at', `${thirtyDaysAgo}T00:00:00`);

  // Get daily stats for last 7 days
  const dailyStats = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, 'yyyy-MM-dd');

    const { count: visits } = await supabase
      .from('analytics')
      .select('*', { count: 'exact', head: true })
      .eq('vendor_id', user.id)
      .eq('event_type', 'visit')
      .gte('created_at', `${dateStr}T00:00:00`)
      .lt('created_at', `${dateStr}T23:59:59`);

    const { count: clicks } = await supabase
      .from('analytics')
      .select('*', { count: 'exact', head: true })
      .eq('vendor_id', user.id)
      .eq('event_type', 'click')
      .gte('created_at', `${dateStr}T00:00:00`)
      .lt('created_at', `${dateStr}T23:59:59`);

    const { count: sales } = await supabase
      .from('analytics')
      .select('*', { count: 'exact', head: true })
      .eq('vendor_id', user.id)
      .eq('event_type', 'sale')
      .gte('created_at', `${dateStr}T00:00:00`)
      .lt('created_at', `${dateStr}T23:59:59`);

    dailyStats.push({
      date: format(date, 'MMM d'),
      visits: visits || 0,
      clicks: clicks || 0,
      sales: sales || 0,
    });
  }

  // Get top products by clicks
  const { data: topProducts } = await supabase
    .from('analytics')
    .select('product_id, metadata')
    .eq('vendor_id', user.id)
    .eq('event_type', 'click')
    .gte('created_at', `${thirtyDaysAgo}T00:00:00`);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">Track your store performance and customer engagement</p>
      </div>

      {/* Summary Cards - Mobile: 1 column, Desktop: 3 columns */}
      <div className="grid grid-cols-1 gap-3 sm:gap-6 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <Eye className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Visits (30d)</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{totalVisits || 0}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <MousePointerClick className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Clicks (30d)</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{totalClicks || 0}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Sales (30d)</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{totalSales || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Stats - Mobile: Cards, Desktop: Table */}
      <div className="rounded-xl bg-white shadow-sm">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Last 7 Days</h2>
        </div>
        {/* Mobile: Card Layout */}
        <div className="sm:hidden divide-y divide-gray-200">
          {dailyStats.map((stat) => (
            <div key={stat.date} className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-900">{stat.date}</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <p className="text-xs text-gray-500">Visits</p>
                  <p className="text-sm font-bold text-gray-900">{stat.visits}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Clicks</p>
                  <p className="text-sm font-bold text-gray-900">{stat.clicks}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Sales</p>
                  <p className="text-sm font-bold text-gray-900">{stat.sales}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Desktop: Table Layout */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Visits
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Clicks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Sales
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dailyStats.map((stat) => (
                <tr key={stat.date}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {stat.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stat.visits}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stat.clicks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stat.sales}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


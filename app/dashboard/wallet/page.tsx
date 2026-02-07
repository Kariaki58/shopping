import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';

export default async function WalletPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const { data: wallet } = await supabase
    .from('wallets')
    .select('*')
    .eq('vendor_id', user.id)
    .single();

  const { data: transactions } = await supabase
    .from('wallet_transactions')
    .select('*')
    .eq('wallet_id', wallet?.id || '')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Wallet</h1>
        <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">Manage your earnings and transactions</p>
      </div>

      {/* Wallet Summary - Mobile: Stacked, Desktop: Grid */}
      <div className="grid grid-cols-1 gap-3 sm:gap-6 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <Wallet className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600" />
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
              <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Earnings</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">₦{wallet?.total_earnings?.toLocaleString() || '0'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <TrendingDown className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" />
            </div>
            <div className="sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Charges</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">₦{wallet?.total_charges?.toLocaleString() || '0'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History - Mobile optimized */}
      <div className="rounded-xl bg-white shadow-sm">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Transaction History</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {transactions && transactions.length > 0 ? (
            transactions.map((transaction) => (
              <div key={transaction.id} className="px-4 sm:px-6 py-3 sm:py-4 active:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{transaction.description}</p>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                      {format(new Date(transaction.created_at), 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-base sm:text-lg font-bold ${
                      transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'credit' ? '+' : '-'}₦{transaction.amount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="px-4 sm:px-6 py-8 sm:py-12 text-center text-gray-500">
              <p className="text-sm sm:text-base">No transactions yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


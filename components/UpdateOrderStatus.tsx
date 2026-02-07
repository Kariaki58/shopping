'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';

type Order = Database['public']['Tables']['orders']['Row'];

interface UpdateOrderStatusProps {
  order: Order;
}

const statuses: Order['status'][] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export function UpdateOrderStatus({ order }: UpdateOrderStatusProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: Order['status']) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', order.id);

      if (error) throw error;

      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <select
      value={order.status}
      onChange={(e) => handleStatusChange(e.target.value as Order['status'])}
      disabled={loading}
      className="rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 min-h-[44px]"
    >
      {statuses.map((status) => (
        <option key={status} value={status}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </option>
      ))}
    </select>
  );
}


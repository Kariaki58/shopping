'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Trash2 } from 'lucide-react';

interface DeleteProductButtonProps {
  productId: string;
}

export function DeleteProductButton({ productId }: DeleteProductButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to delete product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="inline-flex items-center justify-center rounded-xl bg-red-100 px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-200 disabled:opacity-50 active:scale-95 transition-transform min-h-[44px] min-w-[44px]"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}


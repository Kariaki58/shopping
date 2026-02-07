'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { ShoppingCart, Image as ImageIcon } from 'lucide-react';
import type { Database } from '@/types/database.types';

type Product = Database['public']['Tables']['products']['Row'];
type Vendor = Database['public']['Tables']['vendors']['Row'];

interface ProductCardProps {
  product: Product;
  vendor: Vendor;
}

export function ProductCard({ product, vendor }: ProductCardProps) {
  const [trackingClick, setTrackingClick] = useState(false);

  const handleClick = async () => {
    if (!trackingClick) {
      setTrackingClick(true);
      // Track click
      await supabase.from('analytics').insert({
        vendor_id: vendor.user_id,
        event_type: 'click',
        product_id: product.id,
      });
    }
  };

  const handleOrderClick = () => {
    // Navigate to checkout page
    window.location.href = `/checkout/${product.id}`;
  };

  return (
    <div
      className="rounded-xl bg-white shadow-sm overflow-hidden active:scale-98 transition-transform cursor-pointer"
      onClick={handleClick}
    >
      <div className="relative h-56 sm:h-64 w-full bg-gray-200">
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageIcon className="h-12 w-12 text-gray-400" />
          </div>
        )}
      </div>
      <div className="p-4 sm:p-5">
        <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-2">{product.name}</h3>
        {product.description && (
          <p className="mt-1 text-xs sm:text-sm text-gray-500 line-clamp-2">{product.description}</p>
        )}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xl sm:text-2xl font-bold text-indigo-600">₦{product.price.toLocaleString()}</p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleOrderClick();
            }}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-transform shadow-md w-full sm:w-auto"
          >
            <ShoppingCart className="mr-2 h-5 w-5" />
            Order Now
          </button>
        </div>
      </div>
    </div>
  );
}


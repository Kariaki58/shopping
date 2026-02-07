import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import { ProductForm } from '@/components/ProductForm';
import { DeleteProductButton } from '@/components/DeleteProductButton';
import { CopyCheckoutLink } from '@/components/CopyCheckoutLink';

export default async function ProductsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('vendor_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Mobile: Stacked layout, Desktop: Side by side */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">Manage your product catalog</p>
        </div>
        <div className="w-full sm:w-auto">
          <ProductForm mode="create" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {products && products.length > 0 ? (
          products.map((product) => (
            <div key={product.id} className="rounded-xl bg-white shadow-sm overflow-hidden active:scale-98 transition-transform">
              <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-48 sm:h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 sm:h-56 w-full items-center justify-center">
                    <ImageIcon className="h-12 w-12 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="p-4 sm:p-5">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-2">{product.name}</h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-500 line-clamp-2">{product.description}</p>
                <p className="mt-2 text-lg sm:text-xl font-bold text-indigo-600">₦{product.price.toLocaleString()}</p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                      product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <div className="flex gap-2">
                      <ProductForm key={`edit-${product.id}`} mode="edit" product={product} />
                      <DeleteProductButton productId={product.id} />
                    </div>
                  </div>
                  {product.is_active && (
                    <div className="pt-2 border-t border-gray-100">
                      <CopyCheckoutLink productId={product.id} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-lg bg-white p-12 text-center shadow">
            <p className="text-gray-500">No products yet. Create your first product to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}


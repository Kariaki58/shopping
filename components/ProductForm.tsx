'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Plus, Edit, X } from 'lucide-react';
import type { Database } from '@/types/database.types';

type Product = Database['public']['Tables']['products']['Row'];

interface ProductFormProps {
  mode: 'create' | 'edit';
  product?: Product;
}

export function ProductForm({ mode, product }: ProductFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isClosingRef = useRef(false);
  const previousProductIdRef = useRef<string | undefined>(product?.id);
  
  // Initialize form data based on product or empty for new product
  const getInitialFormData = () => ({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price?.toString() || '',
    is_active: product?.is_active ?? true,
    images: product?.images || [] as string[],
    variants: product?.variants || null,
  });
  
  const [formData, setFormData] = useState(getInitialFormData());
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  // Reset form when modal opens (not when it closes)
  useEffect(() => {
    // Don't run if modal is closed
    if (!isOpen) {
      return;
    }
    
    // CRITICAL: Don't run if we're in the process of closing
    // This prevents the modal from reopening after router.refresh()
    if (isClosingRef.current) {
      return;
    }
    
    // Only reset if product ID actually changed (for edit mode) or if opening for the first time
    const productIdChanged = mode === 'edit' && product?.id !== previousProductIdRef.current;
    const isFirstOpen = previousProductIdRef.current === undefined && mode === 'edit';
    
    if (mode === 'edit' && !productIdChanged && !isFirstOpen) {
      return;
    }
    
    previousProductIdRef.current = product?.id;
    
    if (mode === 'create') {
      // Reset to empty form for new product
      setFormData({
        name: '',
        description: '',
        price: '',
        is_active: true,
        images: [],
        variants: null,
      });
      setImageFiles([]);
      setError('');
    } else if (product) {
      // Load product data for edit mode
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        is_active: product.is_active ?? true,
        images: product.images || [],
        variants: product.variants || null,
      });
      setImageFiles([]);
      setError('');
    }
  }, [isOpen, mode, product?.id]);
  
  // Separate effect to reset closing flag when modal is fully closed
  useEffect(() => {
    if (!isOpen && isClosingRef.current) {
      // Reset closing flag after modal is fully closed
      const timer = setTimeout(() => {
        isClosingRef.current = false;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('Not authenticated');
      }

      // Upload images if any
      let imageUrls = formData.images;
      if (imageFiles.length > 0) {
        const uploadPromises = imageFiles.map(async (file) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          const { data } = supabase.storage
            .from('product-images')
            .getPublicUrl(fileName);

          return data.publicUrl;
        });

        imageUrls = await Promise.all(uploadPromises);
      }

      const productData = {
        name: formData.name,
        description: formData.description || null,
        price: parseFloat(formData.price),
        images: imageUrls,
        is_active: formData.is_active,
        variants: formData.variants,
      };

      if (mode === 'create') {
        const { error: insertError } = await supabase
          .from('products')
          .insert({
            ...productData,
            vendor_id: user.id,
          });

        if (insertError) throw insertError;
      } else if (product) {
        const { error: updateError } = await supabase
          .from('products')
          .update(productData)
          .eq('id', product.id);

        if (updateError) throw updateError;
      }

      // Clear form data after successful submission
      if (mode === 'create') {
        setFormData({
          name: '',
          description: '',
          price: '',
          is_active: true,
          images: [],
          variants: null,
        });
        setImageFiles([]);
      }
      
      isClosingRef.current = true;
      setIsOpen(false);
      // Refresh after successful submission
      setTimeout(() => {
        router.refresh();
        // Reset closing flag after refresh completes
        setTimeout(() => {
          isClosingRef.current = false;
        }, 200);
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImageFiles(Array.from(e.target.files));
    }
  };

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    isClosingRef.current = false;
    setIsOpen(true);
  };

  const handleClose = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    isClosingRef.current = true;
    setIsOpen(false);
    // Don't refresh on close - only refresh after successful submission
  };

  return (
    <>
      {mode === 'create' ? (
        <button
          onClick={handleOpen}
          className="inline-flex items-center justify-center w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-transform shadow-lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Product
        </button>
      ) : (
        <button
          onClick={handleOpen}
          className="inline-flex items-center justify-center rounded-xl bg-gray-100 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 active:scale-95 transition-transform"
        >
          <Edit className="h-4 w-4" />
        </button>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-white/30 backdrop-blur-md p-0 sm:p-4"
          onClick={(e) => {
            // Close modal when clicking backdrop
            if (e.target === e.currentTarget) {
              handleClose(e);
            }
          }}
        >
          <div 
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-xl bg-white p-6 shadow-xl border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-white pb-2 border-b">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                {mode === 'create' ? 'Add New Product' : 'Edit Product'}
              </h2>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-gray-600 active:scale-95 transition-transform"
                type="button"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-4 border border-red-200">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Price (₦)</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Images</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  key={isOpen ? 'file-input-' + Date.now() : 'file-input'} // Reset file input when modal opens
                  className="block w-full text-base text-gray-500 file:mr-4 file:rounded-xl file:border-0 file:bg-indigo-50 file:px-4 file:py-3 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 active:file:scale-95 transition-transform"
                />
                {imageFiles.length > 0 && (
                  <p className="mt-2 text-sm text-gray-600">
                    {imageFiles.length} file(s) selected
                  </p>
                )}
              </div>

              <div className="flex items-center py-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="is_active" className="ml-3 text-sm font-medium text-gray-700">
                  Product is active
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto rounded-xl border border-gray-300 bg-white px-6 py-3.5 text-base font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-transform"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 active:scale-95 transition-transform shadow-lg"
                >
                  {loading ? 'Saving...' : mode === 'create' ? 'Create Product' : 'Update Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}


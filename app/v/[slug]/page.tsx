import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Package, Phone, MessageCircle } from 'lucide-react';
import { TrackVisit } from '@/components/TrackVisit';
import { ProductCard } from '@/components/ProductCard';

export default async function VendorCatalogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Next.js 16: params is now a Promise, must await it
  const { slug } = await params;
  const supabase = await createClient();

  // Get vendor by slug
  const { data: vendor } = await supabase
    .from('vendors')
    .select('*')
    .eq('slug', slug)
    .maybeSingle(); // Use maybeSingle() to handle no rows gracefully

  if (!vendor) {
    notFound();
  }

  // Track visit (non-blocking, fire and forget)
  // Using IIFE to handle async without blocking
  (async () => {
    try {
      await supabase.from('analytics').insert({
        vendor_id: vendor.user_id,
        event_type: 'visit',
        metadata: { slug },
      });
    } catch (error) {
      // Ignore tracking errors - don't block page render
      console.warn('Failed to track visit:', error);
    }
  })();

  // Get active products
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('vendor_id', vendor.user_id)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  const whatsappNumber = vendor.whatsapp_number.replace(/[^0-9]/g, '');
  const shareableLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/v/${slug}`;

  return (
    <div className="min-h-screen bg-gray-50 pb-4">
      <TrackVisit vendorId={vendor.user_id} />
      
      {/* Mobile-First Header */}
      <div className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="px-4 py-4 sm:px-6 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{vendor.business_name}</h1>
              {vendor.description && (
                <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">{vendor.description}</p>
              )}
            </div>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi! I'm interested in your products.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-green-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-green-700 active:scale-95 transition-transform shadow-lg w-full sm:w-auto"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Contact on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Products Grid - Mobile optimized */}
      <div className="px-4 py-4 sm:px-6 sm:py-8">
        {products && products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} vendor={vendor} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-white p-8 sm:p-12 text-center shadow-sm">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">No products available</h3>
            <p className="mt-2 text-sm text-gray-500">This vendor hasn't added any products yet.</p>
          </div>
        )}
      </div>

      {/* Footer - Minimal on mobile */}
      <footer className="mt-8 sm:mt-12 border-t border-gray-200 bg-white">
        <div className="px-4 py-4 sm:px-6 sm:py-6">
          <p className="text-center text-xs sm:text-sm text-gray-500">
            Powered by WhatsApp Vendor Platform
          </p>
        </div>
      </footer>
    </div>
  );
}


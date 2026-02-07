'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { ShoppingCart, CheckCircle, Loader2, ArrowLeft, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Shield, Truck, Lock, Star } from 'lucide-react';
import Link from 'next/link';
import type { Database } from '@/types/database.types';

type Product = Database['public']['Tables']['products']['Row'];
type Vendor = Database['public']['Tables']['vendors']['Row'];

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.productId as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [showDescription, setShowDescription] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_state: '',
    customer_city: '',
    customer_address: '',
    quantity: 1,
    notes: '',
  });

  // Touch swipe handlers for mobile image carousel
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd || !product?.images) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentImageIndex < product.images.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
    if (isRightSwipe && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data: productData, error: productError } = await supabase
          .from('products')
          .select('*')
          .eq('id', productId)
          .eq('is_active', true)
          .single();

        if (productError || !productData) {
          setError('Product not found or inactive');
          setLoading(false);
          return;
        }

        setProduct(productData);

        // Get vendor info
        const { data: vendorData, error: vendorError } = await supabase
          .from('vendors')
          .select('*')
          .eq('user_id', productData.vendor_id)
          .single();

        if (vendorError || !vendorData) {
          setError('Vendor not found');
          setLoading(false);
          return;
        }

        setVendor(vendorData);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Failed to load product');
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    if (!product || !vendor) {
      setError('Product or vendor information missing');
      setSubmitting(false);
      return;
    }

    try {
      const totalAmount = product.price * formData.quantity;
      const items = [{
        product_id: product.id,
        product_name: product.name,
        quantity: formData.quantity,
        price: product.price,
        total: totalAmount,
      }];

      // Create order via API
      const response = await fetch('/api/orders/public', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vendor_id: vendor.user_id,
          customer_name: formData.customer_name,
          customer_phone: formData.customer_phone,
          customer_email: formData.customer_email || null,
          customer_state: formData.customer_state || null,
          customer_city: formData.customer_city || null,
          customer_address: formData.customer_address || null,
          items,
          total_amount: totalAmount,
          notes: formData.notes || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      // Track sale
      await supabase.from('analytics').insert({
        vendor_id: vendor.user_id,
        event_type: 'sale',
        product_id: product.id,
        metadata: { order_id: data.order.id, total_amount: totalAmount },
      });

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to complete checkout');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <p className="text-lg font-semibold text-red-600">{error}</p>
          <Link
            href="/"
            className="mt-4 inline-block text-indigo-600 hover:text-indigo-700"
          >
            Go to Home
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-600" />
          <h2 className="mt-4 text-2xl font-bold text-gray-900">Order Placed Successfully!</h2>
          <p className="mt-2 text-gray-600">
            Your order has been received. The vendor will contact you shortly.
          </p>
          <div className="mt-6 space-y-3">
            <Link
              href="/"
              className="block w-full rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-transform"
            >
              Return to Home
            </Link>
            {vendor && (
              <a
                href={`https://wa.me/${vendor.whatsapp_number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi! I just placed an order. Please confirm.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full rounded-xl bg-green-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-green-700 active:scale-95 transition-transform"
              >
                Contact Vendor on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!product || !vendor) return null;

  const totalAmount = product.price * formData.quantity;

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="px-4 py-4">
          <Link
            href={`/v/${vendor.slug}`}
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            <span className="text-sm font-medium">Back to Store</span>
          </Link>
        </div>
      </div>

      <div className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-2xl">
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Product Info with Image Carousel */}
            <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Product Details</h2>
              
              {/* Image Carousel */}
              {product.images && product.images.length > 0 ? (
                <div className="relative mb-4">
                  <div 
                    className="relative w-full h-64 sm:h-80 rounded-xl overflow-hidden bg-gray-100 touch-pan-y shadow-inner"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                  >
                    <img
                      src={product.images[currentImageIndex]}
                      alt={`${product.name} - Image ${currentImageIndex + 1}`}
                      className="w-full h-full object-cover select-none"
                      draggable={false}
                    />
                    
                    {/* Navigation Arrows */}
                    {product.images.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => 
                            prev === 0 ? product.images.length - 1 : prev - 1
                          )}
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all active:scale-95"
                          aria-label="Previous image"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => 
                            prev === product.images.length - 1 ? 0 : prev + 1
                          )}
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all active:scale-95"
                          aria-label="Next image"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>
                  
                  {/* Image Indicators */}
                  {product.images.length > 1 && (
                    <div className="flex justify-center gap-2 mt-3">
                      {product.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`h-2 rounded-full transition-all ${
                            index === currentImageIndex
                              ? 'w-8 bg-indigo-600'
                              : 'w-2 bg-gray-300 hover:bg-gray-400'
                          }`}
                          aria-label={`Go to image ${index + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-64 sm:h-80 rounded-xl bg-gray-200 flex items-center justify-center mb-4 border-2 border-dashed border-gray-300">
                  <p className="text-gray-400">No image available</p>
                </div>
              )}
              
              <div className="space-y-3">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{product.name}</h3>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold text-indigo-600">
                    ₦{product.price.toLocaleString()}
                  </p>
                </div>
                
                {/* Collapsible Description */}
                {product.description && (
                  <div className="border-t border-gray-200 pt-3">
                    <button
                      onClick={() => setShowDescription(!showDescription)}
                      className="w-full flex items-center justify-between text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
                    >
                      <span>Product Description</span>
                      {showDescription ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                    {showDescription && (
                      <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                        {product.description}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Trust Badges */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span>Secure Payment</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Truck className="h-4 w-4 text-blue-600" />
                    <span>Fast Delivery</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Lock className="h-4 w-4 text-indigo-600" />
                    <span>Protected Order</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Star className="h-4 w-4 text-yellow-600" />
                    <span>Quality Assured</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm border border-gray-100">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-1">Checkout</h2>
                <p className="text-sm text-gray-500">Fill in your details to complete your order</p>
              </div>
              
              {error && (
                <div className="mb-4 rounded-xl bg-red-50 p-4 border border-red-200">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.customer_phone}
                    onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="+234 123 456 7890"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customer_state}
                    onChange={(e) => setFormData({ ...formData, customer_state: e.target.value })}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Lagos"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customer_city}
                    onChange={(e) => setFormData({ ...formData, customer_city: e.target.value })}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ikeja"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Address *
                  </label>
                  <textarea
                    required
                    value={formData.customer_address}
                    onChange={(e) => setFormData({ ...formData, customer_address: e.target.value })}
                    rows={3}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Street address, building, apartment, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Any special instructions..."
                  />
                </div>

                {/* Order Summary */}
                <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 p-5 border-2 border-indigo-100">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Order Summary</h3>
                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Price × {formData.quantity}</span>
                      <span className="font-medium text-gray-900">
                        ₦{(product.price * formData.quantity).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Delivery</span>
                      <span className="font-medium text-indigo-600">Contact Seller</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t-2 border-indigo-200">
                    <span className="text-base font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-indigo-600">
                      ₦{totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-base font-bold text-white hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-5 w-5" />
                      <span>Complete Secure Order</span>
                    </>
                  )}
                </button>

                {/* Security & Trust Info */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                    <Lock className="h-3 w-3" />
                    <span>Your payment information is secure and encrypted</span>
                  </div>
                  <p className="text-xs text-center text-gray-500">
                    * Payment will be processed after order confirmation by the vendor
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


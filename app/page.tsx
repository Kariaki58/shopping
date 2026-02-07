import Link from 'next/link';
import { ShoppingBag, Users, TrendingUp, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Mobile optimized */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold tracking-tight text-white">
              WhatsApp Vendor Platform
            </h1>
            <p className="mt-4 sm:mt-6 text-base sm:text-lg leading-7 sm:leading-8 text-indigo-100 px-2">
              Showcase and sell your products with a beautiful, shareable catalog.
              Perfect for WhatsApp vendors who want to grow their business online.
            </p>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-x-6">
              <Link
                href="/auth/signup"
                className="w-full sm:w-auto rounded-xl bg-white px-8 py-4 text-base font-bold text-indigo-600 shadow-lg hover:bg-indigo-50 active:scale-95 transition-transform"
              >
                Get started
              </Link>
              <Link
                href="/auth/login"
                className="w-full sm:w-auto text-base font-semibold leading-6 text-white hover:text-indigo-100 active:scale-95 transition-transform"
              >
                Sign in <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section - Mobile optimized */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900">
            Everything you need to sell online
          </h2>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600">
            Powerful features designed for WhatsApp vendors
          </p>
        </div>

        <div className="mt-8 sm:mt-16 grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-gray-50 p-5 sm:p-6">
            <ShoppingBag className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-600" />
            <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-bold text-gray-900">Product Catalog</h3>
            <p className="mt-2 text-sm text-gray-600">
              Create beautiful product listings with images, descriptions, and variants.
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-5 sm:p-6">
            <Users className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-600" />
            <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-bold text-gray-900">Shareable Links</h3>
            <p className="mt-2 text-sm text-gray-600">
              Get a unique link to share on WhatsApp and social media.
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-5 sm:p-6">
            <TrendingUp className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-600" />
            <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-bold text-gray-900">Analytics</h3>
            <p className="mt-2 text-sm text-gray-600">
              Track visits, clicks, and sales to understand your customers.
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-5 sm:p-6">
            <Shield className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-600" />
            <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-bold text-gray-900">Secure Wallet</h3>
            <p className="mt-2 text-sm text-gray-600">
              Manage your earnings with our built-in wallet system.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section - Mobile optimized */}
      <div className="bg-indigo-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900">
              Ready to start selling?
            </h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600">
              Join thousands of vendors already using our platform
            </p>
            <div className="mt-6 sm:mt-8">
              <Link
                href="/auth/signup"
                className="inline-block rounded-xl bg-indigo-600 px-8 py-4 text-base font-bold text-white shadow-lg hover:bg-indigo-500 active:scale-95 transition-transform"
              >
                Create your account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

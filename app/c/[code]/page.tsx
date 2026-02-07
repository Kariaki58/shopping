import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';

export default async function ShortUrlRedirectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  try {
    // Next.js 16: params is now a Promise, must await it
    const { code } = await params;
    const supabase = await createClient();

    // First, verify table exists by doing a simple count query
    // This will fail with a clear error if table doesn't exist
    const { error: tableCheckError } = await supabase
      .from('short_urls')
      .select('id')
      .limit(1);

    if (tableCheckError) {
      // Table doesn't exist or RLS is blocking
      if (
        tableCheckError.message?.includes('relation') ||
        tableCheckError.message?.includes('does not exist') ||
        tableCheckError.code === '42P01'
      ) {
        return (
          <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <div className="text-center max-w-md">
              <h1 className="text-6xl font-bold text-gray-900">404</h1>
              <h2 className="mt-4 text-2xl font-semibold text-gray-700">Database Setup Required</h2>
              <p className="mt-2 text-gray-600">
                The short_urls table doesn't exist yet. Please run the migration:
              </p>
              <ul className="mt-4 text-left text-sm text-gray-600 space-y-2 max-w-sm mx-auto">
                <li>1. Go to Supabase Dashboard → SQL Editor</li>
                <li>2. Run: supabase/migrations/005_create_url_shortener.sql</li>
                <li>3. Run: supabase/migrations/006_fix_short_urls_rls.sql</li>
              </ul>
              <div className="mt-6">
                <a
                  href="/"
                  className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700"
                >
                  Go Home
                </a>
              </div>
            </div>
          </div>
        );
      }
    }

    // Now query for the specific short URL
    const { data: shortUrl, error } = await supabase
      .from('short_urls')
      .select('*')
      .eq('short_code', code)
      .maybeSingle(); // Use maybeSingle() instead of single() to handle no rows gracefully

    // Handle errors
    if (error) {
      console.error('Error fetching short URL:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });

      // If table doesn't exist, show helpful message
      if (
        error.message?.includes('relation') ||
        error.message?.includes('does not exist') ||
        error.code === '42P01'
      ) {
        return (
          <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <div className="text-center max-w-md">
              <h1 className="text-6xl font-bold text-gray-900">404</h1>
              <h2 className="mt-4 text-2xl font-semibold text-gray-700">Database Setup Required</h2>
              <p className="mt-2 text-gray-600">
                The short_urls table doesn't exist yet. Please run the migration:
              </p>
              <ul className="mt-4 text-left text-sm text-gray-600 space-y-2 max-w-sm mx-auto">
                <li>1. Go to Supabase Dashboard → SQL Editor</li>
                <li>2. Run: supabase/migrations/005_create_url_shortener.sql</li>
                <li>3. Run: supabase/migrations/006_fix_short_urls_rls.sql</li>
              </ul>
              <div className="mt-6">
                <a
                  href="/"
                  className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700"
                >
                  Go Home
                </a>
              </div>
            </div>
          </div>
        );
      }

      // RLS error - show helpful message
      if (error.code === '42501' || error.message?.includes('row-level security')) {
        return (
          <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <div className="text-center max-w-md">
              <h1 className="text-6xl font-bold text-gray-900">403</h1>
              <h2 className="mt-4 text-2xl font-semibold text-gray-700">Access Denied</h2>
              <p className="mt-2 text-gray-600">
                Row Level Security (RLS) is blocking access. Please check your RLS policies:
              </p>
              <ul className="mt-4 text-left text-sm text-gray-600 space-y-2 max-w-sm mx-auto">
                <li>1. Go to Supabase Dashboard → Authentication → Policies</li>
                <li>2. Ensure "Anyone can view short URLs" policy exists</li>
                <li>3. Run: supabase/migrations/006_fix_short_urls_rls.sql</li>
              </ul>
              <div className="mt-6">
                <a
                  href="/"
                  className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700"
                >
                  Go Home
                </a>
              </div>
            </div>
          </div>
        );
      }

      // Other errors - show generic message
      console.error('Unexpected error:', error);
      notFound();
    }

    // If no short URL found (maybeSingle returns null instead of error)
    if (!shortUrl) {
      // Log for debugging
      console.warn(`Short URL not found for code: ${code}`);
      
      // Show helpful error page instead of generic 404
      return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
          <div className="text-center max-w-md">
            <h1 className="text-6xl font-bold text-gray-900">404</h1>
            <h2 className="mt-4 text-2xl font-semibold text-gray-700">Short URL Not Found</h2>
            <p className="mt-2 text-gray-600">
              The short URL code <code className="bg-gray-100 px-2 py-1 rounded">{code}</code> doesn't exist.
            </p>
            <div className="mt-6 space-y-3">
              <p className="text-sm text-gray-500">Possible reasons:</p>
              <ul className="text-left text-sm text-gray-600 space-y-2 max-w-sm mx-auto">
                <li>• The short URL was deleted</li>
                <li>• The code is incorrect</li>
                <li>• The database migrations haven't been run</li>
                <li>• The short URL expired</li>
              </ul>
              <div className="mt-6 space-x-4">
                <a
                  href="/"
                  className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700"
                >
                  Go Home
                </a>
                <a
                  href="/dashboard/products"
                  className="inline-block rounded-xl border border-gray-300 bg-white px-6 py-3 text-base font-semibold text-gray-700 hover:bg-gray-50"
                >
                  My Products
                </a>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Check if expired
    if (shortUrl.expires_at && new Date(shortUrl.expires_at) < new Date()) {
      notFound();
    }

    // Increment click count (non-blocking, fire and forget)
    // Use IIFE to handle async without blocking
    (async () => {
      try {
        await supabase
          .from('short_urls')
          .update({ click_count: (shortUrl.click_count || 0) + 1 })
          .eq('id', shortUrl.id);
        // Success - click counted
      } catch (err) {
        // Ignore click count errors - don't block redirect
        console.warn('Failed to update click count:', err);
      }
    })();

    // Redirect to original URL (absolute path)
    const redirectUrl = shortUrl.original_url.startsWith('/') 
      ? shortUrl.original_url 
      : `/${shortUrl.original_url}`;
    
    redirect(redirectUrl);
  } catch (err: any) {
    // Next.js redirect() throws a special error that should not be caught
    // Re-throw redirect errors so they work properly
    if (err?.digest?.startsWith('NEXT_REDIRECT') || err?.message === 'NEXT_REDIRECT') {
      throw err;
    }
    
    console.error('Short URL redirect error:', err);
    
    // Show helpful error page instead of generic 404
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <h1 className="text-6xl font-bold text-gray-900">500</h1>
          <h2 className="mt-4 text-2xl font-semibold text-gray-700">Server Error</h2>
          <p className="mt-2 text-gray-600">
            An unexpected error occurred while processing your request.
          </p>
          <div className="mt-6 space-y-3">
            <p className="text-sm text-gray-500">Please try:</p>
            <ul className="text-left text-sm text-gray-600 space-y-2 max-w-sm mx-auto">
              <li>• Check if database migrations have been run</li>
              <li>• Verify your Supabase connection</li>
              <li>• Check the browser console for details</li>
            </ul>
            <div className="mt-6">
              <a
                href="/"
                className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}


import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Share2, Menu, X } from 'lucide-react';
import { LogoutButton } from '@/components/LogoutButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { MobileHeader } from '@/components/MobileHeader';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (!user || authError) {
    redirect('/auth/login');
  }

  // Check if email is confirmed (if email confirmation is enabled)
  if (!user.email_confirmed_at) {
    // User exists but email not confirmed
    // Redirect to login with message
    redirect('/auth/login?error=email_not_confirmed');
  }

  // Get vendor data
  const { data: vendor } = await supabase
    .from('vendors')
    .select('*')
    .eq('user_id', user.id)
    .single();

  // If vendor doesn't exist, redirect to signup (shouldn't happen, but safety check)
  if (!vendor) {
    redirect('/auth/signup');
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 sm:pb-0">
      {/* Mobile Header - Simple and compact */}
      <MobileHeader vendor={vendor} />
      
      {/* Desktop Header - Hidden on mobile */}
      <nav className="hidden sm:block bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Vendor Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              {vendor && (
                <Link
                  href={`/v/${vendor.slug}`}
                  target="_blank"
                  className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  View Store
                </Link>
              )}
              <LogoutButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content - Mobile optimized padding */}
      <main className="px-4 py-4 sm:mx-auto sm:max-w-7xl sm:px-6 sm:py-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation - Only visible on mobile */}
      <MobileBottomNav />
    </div>
  );
}


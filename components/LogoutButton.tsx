'use client';

import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { LogOut } from 'lucide-react';

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Logout error:', error);
      }
      // Clear any cached data
      router.push('/auth/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
      // Still redirect even if logout fails
      router.push('/auth/login');
      router.refresh();
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center justify-center rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 active:scale-95 transition-transform min-h-[44px]"
    >
      <LogOut className="mr-2 h-4 w-4" />
      <span className="hidden sm:inline">Logout</span>
    </button>
  );
}


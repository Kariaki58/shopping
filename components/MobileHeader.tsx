'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Share2, Menu, X } from 'lucide-react';
import { LogoutButton } from './LogoutButton';

interface Vendor {
  id: string;
  user_id: string;
  business_name: string;
  slug: string;
  email?: string;
  phone?: string;
  whatsapp_number?: string;
  description?: string;
}

interface MobileHeaderProps {
  vendor: Vendor | null;
}

export function MobileHeader({ vendor }: MobileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm sm:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center">
          <h1 className="text-lg font-bold text-gray-900 truncate max-w-[200px]">
            {vendor?.business_name || 'Dashboard'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {vendor && (
            <Link
              href={`/v/${vendor.slug}`}
              target="_blank"
              className="inline-flex items-center justify-center rounded-full bg-indigo-600 p-2 text-white hover:bg-indigo-700 active:scale-95 transition-transform"
              aria-label="View Store"
            >
              <Share2 className="h-5 w-5" />
            </Link>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="inline-flex items-center justify-center rounded-full p-2 text-gray-600 hover:bg-gray-100 active:scale-95 transition-transform"
            aria-label="Menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      
      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="border-t border-gray-200 bg-white">
          <div className="px-4 py-3">
            <LogoutButton />
          </div>
        </div>
      )}
    </header>
  );
}


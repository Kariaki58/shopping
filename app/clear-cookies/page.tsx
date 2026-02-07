'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function ClearCookiesPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'clearing' | 'cleared' | 'error'>('clearing');

  useEffect(() => {
    const clearAll = async () => {
      try {
        // Sign out from Supabase (clears auth cookies)
        await supabase.auth.signOut();
        
        // Get all cookies and clear them
        const cookies = document.cookie.split(';');
        const domain = window.location.hostname;
        const domainParts = domain.split('.');
        
        // Clear cookies for current domain and parent domains
        cookies.forEach(cookie => {
          const eqPos = cookie.indexOf('=');
          const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
          
          if (name) {
            // Clear for current path
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
            // Clear for root path
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${domain}`;
            
            // Try clearing for parent domain (if applicable)
            if (domainParts.length > 1) {
              const parentDomain = '.' + domainParts.slice(-2).join('.');
              document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${parentDomain}`;
            }
            
            // Clear with no domain specified
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=`;
          }
        });

        // Clear localStorage
        localStorage.clear();
        
        // Clear sessionStorage
        sessionStorage.clear();
        
        // Clear IndexedDB if available
        if ('indexedDB' in window) {
          try {
            const databases = await indexedDB.databases();
            databases.forEach(db => {
              if (db.name) {
                indexedDB.deleteDatabase(db.name);
              }
            });
          } catch (e) {
            // Ignore IndexedDB errors
          }
        }

        setStatus('cleared');
        
        // Redirect to home after 1.5 seconds
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      } catch (error) {
        console.error('Error clearing cookies:', error);
        setStatus('error');
      }
    };

    clearAll();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        {status === 'clearing' && (
          <>
            <div className="mb-4 text-xl font-bold text-gray-900">Clearing cookies and cache...</div>
            <div className="text-sm text-gray-600 mb-4">This will fix the HTTP 431 error</div>
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </>
        )}
        {status === 'cleared' && (
          <>
            <div className="mb-4 text-2xl">✓</div>
            <div className="mb-2 text-lg font-bold text-green-600">Cookies cleared successfully!</div>
            <div className="text-sm text-gray-600">Redirecting to home page...</div>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="mb-4 text-2xl">⚠️</div>
            <div className="mb-2 text-lg font-bold text-red-600">Error clearing cookies</div>
            <div className="text-sm text-gray-600 mb-4">
              Please clear cookies manually:
              <br />
              <strong>Chrome/Edge:</strong> Settings → Privacy → Clear browsing data
              <br />
              <strong>Firefox:</strong> Settings → Privacy → Clear Data
              <br />
              <strong>Safari:</strong> Preferences → Privacy → Manage Website Data
            </div>
            <button
              onClick={() => window.location.href = '/'}
              className="mt-4 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-transform"
            >
              Go to Home
            </button>
          </>
        )}
      </div>
    </div>
  );
}


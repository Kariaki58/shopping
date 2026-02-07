import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  // Check total cookie size to prevent 431 error
  const allCookies = request.cookies.getAll();
  const totalCookieSize = allCookies.reduce((total, cookie) => {
    return total + cookie.name.length + (cookie.value?.length || 0) + 50; // +50 for metadata
  }, 0);

  // If cookies are too large (over 4KB), aggressively clear ALL Supabase cookies
  // HTTP 431 occurs when headers exceed ~8KB, so we need to be conservative
  if (totalCookieSize > 4000) {
    const response = NextResponse.redirect(new URL('/clear-cookies', request.url));
    
    // Clear ALL cookies that might be Supabase-related
    allCookies.forEach(cookie => {
      const name = cookie.name.toLowerCase();
      // Clear any cookie that looks like it's from Supabase
      if (name.includes('sb-') || 
          name.includes('supabase') || 
          name.includes('auth') ||
          name.includes('session')) {
        // In Next.js 16, cookies.delete() only accepts the cookie name
        response.cookies.delete(cookie.name);
      }
    });
    
    return response;
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Only update response if there are cookies to set
          if (cookiesToSet.length > 0) {
            // Check if we're about to exceed cookie size limit
            const newCookieSize = cookiesToSet.reduce((total, cookie) => {
              return total + cookie.name.length + (cookie.value?.length || 0) + 50;
            }, 0);
            
            // If adding new cookies would exceed limit, clear old ones first
            if (totalCookieSize + newCookieSize > 4000) {
              // Clear old Supabase cookies before setting new ones
              allCookies.forEach(cookie => {
                const name = cookie.name.toLowerCase();
                if (name.includes('sb-') || name.includes('supabase')) {
                  // Will be cleared when we create new response
                }
              });
            }
            
            supabaseResponse = NextResponse.next({
              request,
            });
            
            // First, clear old Supabase cookies to prevent accumulation
            const existingSupabaseCookies = allCookies.filter(cookie => {
              const name = cookie.name.toLowerCase();
              return name.includes('sb-') || name.includes('supabase');
            });
            
            existingSupabaseCookies.forEach(cookie => {
              // In Next.js 16, cookies.delete() only accepts the cookie name
              supabaseResponse.cookies.delete(cookie.name);
            });
            
            // Now set new cookies with strict size limits
            cookiesToSet.forEach(({ name, value, options }) => {
              // Limit cookie value size (max 2KB per cookie to be safe)
              const maxCookieSize = 2000;
              const cookieValue = value.length > maxCookieSize 
                ? value.substring(0, maxCookieSize) 
                : value;
              
              // Set cookie with proper options to prevent accumulation
              supabaseResponse.cookies.set(name, cookieValue, {
                ...options,
                // Ensure cookies are properly scoped
                path: options?.path || '/',
                // Set max age to prevent stale cookies (7 days max)
                maxAge: Math.min(options?.maxAge || 60 * 60 * 24 * 7, 60 * 60 * 24 * 7),
                // Use httpOnly and secure for security
                httpOnly: options?.httpOnly ?? true,
                sameSite: options?.sameSite || 'lax',
              });
            });
          }
        },
      },
    }
  );

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Protect vendor routes - redirect to login if not authenticated
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!user || authError) {
      const url = request.nextUrl.clone();
      url.pathname = '/auth/login';
      url.searchParams.set('redirect', request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  }

  // Allow access to auth pages if already logged in (redirect to dashboard)
  // But only redirect if we have a confirmed user (email_confirmed_at is set)
  if (request.nextUrl.pathname.startsWith('/auth/login') || request.nextUrl.pathname.startsWith('/auth/signup')) {
    if (user && !authError && user.email_confirmed_at) {
      const url = request.nextUrl.clone();
      // Check for redirect parameter
      const redirectTo = request.nextUrl.searchParams.get('redirect') || '/dashboard';
      url.pathname = redirectTo;
      url.searchParams.delete('redirect');
      return NextResponse.redirect(url);
    }
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is. If you're
  // creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely.

  return supabaseResponse;
}


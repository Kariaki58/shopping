import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - API routes (to avoid unnecessary cookie operations)
     * - clear-cookies page (to prevent redirect loops)
     */
    '/((?!_next/static|_next/image|favicon.ico|api|clear-cookies|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};


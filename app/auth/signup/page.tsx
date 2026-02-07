'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { UserPlus } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    businessName: '',
    phone: '',
    whatsappNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create auth user with email confirmation enabled
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/login`,
        },
      });

      // Handle rate limit error - user might still be created even if email fails
      if (authError) {
        if (authError.message.includes('rate limit') || authError.message.includes('Email rate limit')) {
          // Check if user was actually created despite email failure
          if (authData?.user) {
            // User was created! Email just wasn't sent due to rate limit
            // We can proceed with creating vendor profile
            // User will need to confirm email later via Supabase dashboard or resend
            console.warn('User created but email not sent due to rate limit - proceeding with account setup');
            // Continue with vendor profile creation below
          } else {
            // User creation failed completely due to rate limit
            // Provide helpful error with multiple solutions
            const errorMessage = (
              '⚠️ Email Rate Limit Exceeded\n\n' +
              'Supabase has temporarily blocked email sending due to rate limits.\n\n' +
              '📋 SOLUTIONS (choose one):\n\n' +
              '1️⃣ WAIT & RETRY (Recommended)\n' +
              '   • Wait 1 hour for rate limit to reset\n' +
              '   • Then try signing up again\n\n' +
              '2️⃣ USE DIFFERENT EMAIL\n' +
              '   • Try a different email address\n' +
              '   • Each email has its own rate limit\n\n' +
              '3️⃣ MANUAL USER CREATION\n' +
              '   • Go to Supabase Dashboard → Authentication → Users\n' +
              '   • Click "Add user" → Enter email/password\n' +
              '   • Click "Confirm email" on the user\n' +
              '   • Then log in normally\n\n' +
              '4️⃣ FOR DEVELOPMENT ONLY\n' +
              '   • Temporarily disable email confirmation in Supabase\n' +
              '   • Authentication → Settings → Turn OFF "Enable email confirmations"\n' +
              '   • This allows immediate signup without emails\n\n' +
              '💡 Note: Email confirmation is important for security in production.'
            );
            throw new Error(errorMessage);
          }
        } else {
          // Other authentication errors
          throw authError;
        }
      }

      // Check if user was created
      if (!authData?.user) {
        throw new Error('Failed to create user account. Please try again.');
      }

      // If user was created but session is null, email confirmation is required
      if (!authData.session) {
        console.info('User created successfully. Email confirmation required.');
        // We'll still create the vendor profile - user can confirm email later
      }

      // Generate slug from business name
      const slug = formData.businessName
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '') + '-' + Math.random().toString(36).substring(2, 8);

      // Use database function to create vendor profile and wallet
      // This function bypasses RLS and is more reliable for initial account creation
      const { data: vendorId, error: vendorError } = await supabase.rpc('create_vendor_profile', {
        p_user_id: authData.user.id,
        p_business_name: formData.businessName,
        p_phone: formData.phone,
        p_email: formData.email,
        p_whatsapp_number: formData.whatsappNumber,
        p_slug: slug,
        p_description: null,
      });

      if (vendorError) {
        console.error('RPC function error:', vendorError);
        
        // If function doesn't exist or fails, we need to handle it differently
        // Check if email confirmation is required (session might not be available)
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          throw new Error(
            'Account created! Please check your email to confirm your account, then try logging in. ' +
            'If email confirmation is disabled, please contact support.'
          );
        }

        // If we have a session, try direct insert (should work if RLS policy allows)
        const { error: directInsertError } = await supabase
          .from('vendors')
          .insert({
            user_id: authData.user.id,
            business_name: formData.businessName,
            phone: formData.phone,
            email: formData.email,
            whatsapp_number: formData.whatsappNumber,
            slug,
          });

        if (directInsertError) {
          console.error('Direct insert error:', directInsertError);
          throw new Error(
            `Failed to create vendor profile: ${directInsertError.message}. ` +
            'Please make sure the database function "create_vendor_profile" exists. ' +
            'Run the migration file: supabase/migrations/002_fix_rls_policies.sql'
          );
        }

        // Create wallet separately if function failed
        const { error: walletError } = await supabase
          .from('wallets')
          .insert({
            vendor_id: authData.user.id,
            balance: 0,
            total_earnings: 0,
            total_charges: 0,
          });

        if (walletError) {
          console.error('Wallet creation error:', walletError);
          // Don't throw here - vendor was created, wallet can be created later
          console.warn('Wallet creation failed, but vendor profile was created');
        }
      }

      // If session exists, user is confirmed and can proceed
      // If no session, user needs to confirm email but we still created their profile
      if (authData.session) {
        // User is confirmed, redirect to dashboard
        router.push('/dashboard');
        router.refresh();
      } else {
        // User created but needs email confirmation
        // Show success message with instructions
        setError('');
        // Check if this was due to rate limit (authError might still be set)
        const wasRateLimited = authError?.message?.includes('rate limit') || 
                               authError?.message?.includes('Email rate limit');
        
        const message = wasRateLimited
          ? (
              '✅ Account Created Successfully!\n\n' +
              '⚠️ Email Confirmation Required\n\n' +
              'Your account and vendor profile have been created, but the confirmation email ' +
              'could not be sent due to rate limits.\n\n' +
              '📋 NEXT STEPS:\n\n' +
              'Option 1: Manual Confirmation (Fastest)\n' +
              '1. Go to: https://supabase.com/dashboard\n' +
              '2. Select your project\n' +
              '3. Go to: Authentication → Users\n' +
              '4. Find your email address\n' +
              '5. Click on the user\n' +
              '6. Click "Confirm email"\n' +
              '7. Return here and log in\n\n' +
              'Option 2: Wait for Email\n' +
              '• Wait 1 hour for rate limit to reset\n' +
              '• Check your email (and spam folder)\n' +
              '• Click the confirmation link\n' +
              '• Then log in\n\n' +
              'Your vendor profile is ready and waiting!'
            )
          : (
              '✅ Account Created Successfully!\n\n' +
              '📧 Please check your email to confirm your account.\n\n' +
              'If you don\'t see the email:\n' +
              '• Check your spam/junk folder\n' +
              '• Wait a few minutes\n' +
              '• Or manually confirm in Supabase Dashboard\n\n' +
              'Once confirmed, you can log in and access your vendor dashboard.'
            );
        
        alert(message);
        router.push('/auth/login');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-6 sm:py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 sm:space-y-8">
        <div>
          <div className="flex justify-center">
            <UserPlus className="h-14 w-14 sm:h-12 sm:w-12 text-indigo-600" />
          </div>
          <h2 className="mt-4 sm:mt-6 text-center text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Create your vendor account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/auth/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>
          </p>
        </div>
        <form className="mt-6 sm:mt-8 space-y-5 sm:space-y-6" onSubmit={handleSignup}>
          {error && (
            <div className="rounded-xl bg-red-50 p-4 border border-red-200">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label htmlFor="businessName" className="block text-sm font-semibold text-gray-700 mb-2">
                Business Name
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                required
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Your Business Name"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="+234 123 456 7890"
              />
            </div>
            <div>
              <label htmlFor="whatsappNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                WhatsApp Number
              </label>
              <input
                id="whatsappNumber"
                name="whatsappNumber"
                type="tel"
                required
                value={formData.whatsappNumber}
                onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="+234 123 456 7890"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="block w-full rounded-xl border border-gray-300 px-4 py-3.5 text-base text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Minimum 6 characters"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-xl border border-transparent bg-indigo-600 px-6 py-4 text-base font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 active:scale-95 transition-transform shadow-lg"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


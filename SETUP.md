# Setup Instructions

## PWA Icons

You need to create PWA icons for the app to work properly. Create the following icon files in the `public/` directory:

- `icon-192.png` (192x192 pixels)
- `icon-512.png` (512x512 pixels)

You can use any image editor or online tool to create these icons. Recommended tools:
- [PWA Asset Generator](https://github.com/onderceylan/pwa-asset-generator)
- [RealFaviconGenerator](https://realfavicongenerator.net/)
- Any image editor (Photoshop, GIMP, Canva, etc.)

The icons should represent your app/brand. For now, you can use placeholder images, but for production, create proper branded icons.

## Supabase Setup

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note down your project URL and anon key

2. **Run Database Migration**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
   - Run the migration
   - This will create all necessary tables, policies, and storage buckets

3. **Configure Storage**
   - The migration creates a `product-images` bucket automatically
   - Verify it exists in Storage section of Supabase dashboard
   - Make sure it's set to public

4. **Set Environment Variables**
   - Copy `.env.example` to `.env.local`
   - Fill in your Supabase credentials:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
     NEXT_PUBLIC_APP_URL=http://localhost:3000
     ```

## Running the Application

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Testing the Application

1. **Create a Vendor Account**
   - Go to `/auth/signup`
   - Fill in business details
   - Create account

2. **Add Products**
   - Log in to dashboard
   - Go to Products page
   - Add your first product with images

3. **View Your Store**
   - Click "View Store" in dashboard
   - Share the link on WhatsApp

4. **Test Order Flow**
   - Visit your store as a customer
   - Click "Order Now" on a product
   - This opens WhatsApp with pre-filled message

5. **Test Analytics**
   - Visit your store multiple times
   - Click on products
   - Check Analytics dashboard for tracking

6. **Test Wallet System**
   - Create orders (manually or via API)
   - Check Wallet page for balance updates
   - Verify charges are calculated correctly (200 Naira per 10 sales)

## Production Deployment

1. **Build the application:**
```bash
npm run build
```

2. **Deploy to Vercel/Netlify:**
   - Connect your repository
   - Add environment variables
   - Deploy

3. **Update Supabase RLS Policies:**
   - Ensure all policies are correctly set
   - Test with production URL

4. **Update Environment Variables:**
   - Set `NEXT_PUBLIC_APP_URL` to your production domain

## Troubleshooting

### Service Worker Not Registering
- Check browser console for errors
- Ensure you're using HTTPS in production (required for service workers)
- Clear browser cache and reload

### Images Not Uploading
- Verify storage bucket exists in Supabase
- Check storage policies are set correctly
- Verify file size limits (Supabase default is 50MB)

### Authentication Issues
- Verify Supabase URL and keys are correct
- Check RLS policies are enabled
- Ensure email confirmation is disabled for testing (or confirm emails)

### Wallet Not Updating
- Check API route `/api/orders` is accessible
- Verify daily_sales table is being updated
- Check wallet_transactions for transaction history


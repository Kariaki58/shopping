# WhatsApp Vendor Platform - PWA

A Progressive Web App built with Next.js and Supabase that allows WhatsApp vendors to showcase and sell their products online.

## Features

### Vendor Features
- ✅ Account creation and profile management
- ✅ Product upload with images, descriptions, and variants
- ✅ Personal product catalog with shareable WhatsApp links
- ✅ Order management and status tracking
- ✅ Analytics dashboard (visits, clicks, sales)
- ✅ Wallet system for earnings management

### Monetization
- ✅ Charges vendors 200 Naira per day only if they make more than 2 sales
- ✅ Calculation: 200 Naira per every 10 sales/day (rounded down)
- ✅ Example: 2 sales = 0, 10 sales = 200, 15 sales = 200, 20 sales = 400

### Platform Features
- ✅ Support for all vendor types (products, services, etc.)
- ✅ Product variants support
- ✅ Responsive design optimized for mobile
- ✅ PWA functionality (offline support, add to home screen)
- ✅ Real-time analytics tracking

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Backend**: Supabase (Auth, Database, Storage, Realtime)
- **PWA**: Service Worker, Web App Manifest

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd shopping
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Fill in your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. Set up Supabase database:
   - Create a new Supabase project
   - Run the SQL migration from `supabase/migrations/001_initial_schema.sql` in your Supabase SQL editor
   - This will create all necessary tables, policies, and storage buckets

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
shopping/
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Vendor dashboard pages
│   ├── v/                 # Public vendor catalog pages
│   └── api/               # API routes
├── components/            # React components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase client setup
│   └── utils/            # Helper functions
├── types/                 # TypeScript type definitions
├── public/                # Static assets
│   ├── manifest.json     # PWA manifest
│   └── sw.js             # Service worker
└── supabase/             # Database migrations
    └── migrations/
```

## Database Schema

The application uses the following main tables:

- **vendors**: Vendor profiles and business information
- **products**: Product catalog with images and variants
- **orders**: Customer orders and status tracking
- **wallets**: Vendor earnings and balance
- **wallet_transactions**: Transaction history
- **analytics**: Visit, click, and sale tracking
- **daily_sales**: Daily sales and charge calculations

## Key Features Implementation

### Wallet System
The wallet system automatically:
- Credits vendor wallet when orders are placed
- Calculates daily charges based on sales count
- Only charges if vendor makes more than 2 sales per day
- Charges 200 Naira per every 10 sales (rounded down)

### Analytics Tracking
- Tracks page visits automatically
- Tracks product clicks
- Tracks sales when orders are created
- Provides 30-day and 7-day analytics views

### PWA Features
- Service worker for offline support
- Web app manifest for "Add to Home Screen"
- Responsive design optimized for mobile devices

## Security

- Row Level Security (RLS) enabled on all tables
- Vendors can only access their own data
- Public read access for vendor catalogs
- Authenticated routes protected by middleware

## Deployment

1. Build the application:
```bash
npm run build
```

2. Deploy to your preferred hosting platform (Vercel, Netlify, etc.)

3. Update environment variables in your hosting platform

4. Ensure Supabase project is accessible from your domain

## License

MIT

## Support

For issues and questions, please open an issue in the repository.

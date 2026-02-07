import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WhatsApp Vendor Platform",
  description: "Platform for WhatsApp vendors to showcase and sell products",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Script id="register-sw" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                  .then((reg) => console.log('SW registered', reg))
                  .catch((err) => console.log('SW registration failed', err));
              });
            }
          `}
        </Script>
        <Script id="handle-431" strategy="afterInteractive">
          {`
            // Handle HTTP 431 errors automatically
            if (typeof window !== 'undefined') {
              // Check if we're already on clear-cookies page
              if (window.location.pathname !== '/clear-cookies') {
                // Listen for fetch errors
                const originalFetch = window.fetch;
                window.fetch = async function(...args) {
                  try {
                    const response = await originalFetch.apply(this, args);
                    if (response.status === 431) {
                      console.warn('HTTP 431 detected, redirecting to clear cookies...');
                      window.location.href = '/clear-cookies';
                      return response;
                    }
                    return response;
                  } catch (error) {
                    // If fetch fails with network error, it might be 431
                    if (error.message && error.message.includes('431')) {
                      window.location.href = '/clear-cookies';
                    }
                    throw error;
                  }
                };
                
                // Also check cookie size on page load
                const checkCookieSize = () => {
                  const cookies = document.cookie;
                  const cookieSize = new Blob([cookies]).size;
                  // If cookies exceed 4KB, redirect to clear
                  if (cookieSize > 4000) {
                    console.warn('Cookie size too large (' + cookieSize + ' bytes), redirecting...');
                    window.location.href = '/clear-cookies';
                  }
                };
                
                // Check on load
                if (document.readyState === 'loading') {
                  document.addEventListener('DOMContentLoaded', checkCookieSize);
                } else {
                  checkCookieSize();
                }
              }
            }
          `}
        </Script>
      </body>
    </html>
  );
}

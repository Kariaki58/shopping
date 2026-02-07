'use client';

import { useState, useEffect } from 'react';
import { Copy, Check, Link2, Loader2 } from 'lucide-react';

interface CopyCheckoutLinkProps {
  productId: string;
}

export function CopyCheckoutLink({ productId }: CopyCheckoutLinkProps) {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shortUrl, setShortUrl] = useState<string | null>(null);

  // Generate or get short URL on mount
  useEffect(() => {
    const generateShortUrl = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/shorten', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ product_id: productId }),
        });

        const data = await response.json();
        if (response.ok && data.short_url) {
          setShortUrl(data.short_url);
        } else {
          // Fallback to long URL if short URL generation fails
          setShortUrl(`${window.location.origin}/checkout/${productId}`);
        }
      } catch (err) {
        console.error('Failed to generate short URL:', err);
        // Fallback to long URL
        setShortUrl(`${window.location.origin}/checkout/${productId}`);
      } finally {
        setLoading(false);
      }
    };

    generateShortUrl();
  }, [productId]);

  const handleCopy = async () => {
    const urlToCopy = shortUrl || `${window.location.origin}/checkout/${productId}`;
    
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = urlToCopy;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      disabled={loading}
      className="inline-flex items-center justify-center rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 active:scale-95 transition-transform disabled:opacity-50"
      title="Copy checkout link"
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : copied ? (
        <>
          <Check className="mr-2 h-4 w-4" />
          Copied!
        </>
      ) : (
        <>
          <Link2 className="mr-2 h-4 w-4" />
          Copy Link
        </>
      )}
    </button>
  );
}


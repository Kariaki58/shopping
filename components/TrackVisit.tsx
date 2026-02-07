'use client';

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

interface TrackVisitProps {
  vendorId: string;
}

export function TrackVisit({ vendorId }: TrackVisitProps) {
  useEffect(() => {
    // Track visit on client side for better accuracy
    supabase.from('analytics').insert({
      vendor_id: vendorId,
      event_type: 'visit',
    }).then(() => {
      // Silently handle - analytics shouldn't break the page
    });
  }, [vendorId]);

  return null;
}


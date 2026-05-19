'use client';

import { createClient } from '@/core/lib/supabase/client';
import { createContext, useContext, type ReactNode } from 'react';

const SupabaseContext = createContext<ReturnType<typeof createClient> | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const supabase = createClient();

  return (
    <SupabaseContext.Provider value={supabase}>
      {children}
    </SupabaseContext.Provider>
  );
}

export function useSupabase() {
  const ctx = useContext(SupabaseContext);
  if (!ctx) throw new Error('useSupabase must be used within Providers');
  return ctx;
}

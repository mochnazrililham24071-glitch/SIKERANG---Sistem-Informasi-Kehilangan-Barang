'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { AppUser } from '@/lib/types';

/* ------------------------------ Theme ------------------------------ */
interface ThemeCtx {
  isDark: boolean;
  toggle: () => void;
}
const ThemeContext = createContext<ThemeCtx>({ isDark: false, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

/* ------------------------------ Toast ------------------------------ */
type ToastFn = (message: string) => void;
const ToastContext = createContext<ToastFn>(() => {});
export const useToast = () => useContext(ToastContext);

/* ------------------------------ User ------------------------------ */
const UserContext = createContext<AppUser | null>(null);
export const useUser = () => useContext(UserContext);
export function UserProvider({ user, children }: { user: AppUser | null; children: ReactNode }) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

export function Providers({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sinkronkan state dengan class yang sudah dipasang skrip inline di <head> (mencegah kedip)
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const showToast = useCallback<ToastFn>((message) => {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const toggle = useCallback(() => {
    const next = document.documentElement.classList.toggle('dark');
    setIsDark(next);
    try {
      localStorage.setItem('sikerang-theme', next ? 'dark' : 'light');
    } catch {}
    showToast(next ? 'Mode Gelap (Anti-Silau) diaktifkan' : 'Mode Terang Lembut diaktifkan');
  }, [showToast]);

  return (
    <ThemeContext.Provider value={{ isDark, toggle }}>
      <ToastContext.Provider value={showToast}>
        {children}
        {toast && (
          <div
            id="toastBanner"
            role="status"
            aria-live="polite"
            className="fixed bottom-24 lg:bottom-6 right-5 z-[60] bg-navySidebar text-white px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2.5 border border-white/15"
          >
            <CheckCircle2 className="w-4 h-4 text-cyanBrand-bright shrink-0" />
            <span id="toastMessage">{toast}</span>
          </div>
        )}
      </ToastContext.Provider>
    </ThemeContext.Provider>
  );
}

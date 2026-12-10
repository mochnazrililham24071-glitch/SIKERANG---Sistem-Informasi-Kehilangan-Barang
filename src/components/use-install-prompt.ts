'use client';

import { useEffect, useState } from 'react';

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Tombol "Pasang Aplikasi": Android/Chrome memakai beforeinstallprompt; iOS Safari diberi petunjuk manual. */
export function useInstallPrompt() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [standalone, setStandalone] = useState(true);

  useEffect(() => {
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setStandalone(window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  return {
    canShow: !standalone && (!!evt || isIos),
    /** Mengembalikan pesan untuk toast bila perlu (iOS), atau undefined. */
    async prompt(): Promise<string | undefined> {
      if (evt) {
        await evt.prompt();
        const { outcome } = await evt.userChoice;
        setEvt(null);
        return outcome === 'accepted' ? 'Aplikasi dipasang ke layar utama' : undefined;
      }
      return 'Di Safari: ketuk tombol Bagikan → “Tambahkan ke Layar Utama”.';
    },
  };
}

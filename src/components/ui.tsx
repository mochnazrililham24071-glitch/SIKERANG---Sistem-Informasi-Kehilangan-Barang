'use client';

import { useEffect, type ReactNode } from 'react';
import {
  BookOpen, Briefcase, FileText, IdCard, KeyRound, Laptop, MoreHorizontal, Shirt, Wallet, Watch, X, type LucideIcon,
} from 'lucide-react';
import type { AppUser, ItemStatus, ItemType, PublicItem } from '@/lib/types';
import { initialOf } from '@/lib/format';
import { ItemIllustration, illustrationForCategory } from './svg/item-illustration';

export const CATEGORY_ICON: Record<string, LucideIcon> = {
  laptop: Laptop,
  watch: Watch,
  shirt: Shirt,
  briefcase: Briefcase,
  wallet: Wallet,
  'id-card': IdCard,
  'book-open': BookOpen,
  'key-round': KeyRound,
  'file-text': FileText,
  'more-horizontal': MoreHorizontal,
};

export function TypeBadge({ type, size = 'md' }: { type: ItemType; size?: 'sm' | 'md' | 'lg' }) {
  const text = size === 'lg' ? 'text-[11px]' : size === 'sm' ? 'text-[9px]' : 'text-[10px]';
  const pad = size === 'sm' ? 'px-2 py-0.5' : 'px-2.5 py-0.5';
  return type === 'kehilangan' ? (
    <span className={`inline-block ${pad} rounded-full bg-coralBrand-soft border border-coralBrand-border text-coralBrand-text ${text} font-extrabold uppercase`}>KEHILANGAN</span>
  ) : (
    <span className={`inline-block ${pad} rounded-full bg-cyanBrand-soft border border-cyanBrand/30 text-cyanBrand-dark ${text} font-extrabold uppercase`}>TEMUAN</span>
  );
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  return status === 'SELESAI' ? (
    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase">SELESAI</span>
  ) : (
    <span className="px-2.5 py-0.5 rounded-full bg-cyanBrand-soft border border-cyanBrand/30 text-cyanBrand-dark text-[10px] font-extrabold uppercase">{status}</span>
  );
}

/** Foto barang bila ada, jika tidak ilustrasi vektor sesuai kategori. */
export function ItemThumb({ item }: Pick<{ item: PublicItem }, 'item'>) {
  return item.photo_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.photo_url} alt={item.title} loading="lazy" className="w-full h-full object-cover" />
  ) : (
    <ItemIllustration kind={illustrationForCategory(item.category)} />
  );
}

export function UserAvatar({ user, name, url }: { user?: AppUser | null; name?: string; url?: string }) {
  const n = user?.name ?? name ?? 'M';
  const u = user?.avatarUrl ?? url ?? '';
  // eslint-disable-next-line @next/next/no-img-element
  return u ? <img src={u} alt={n} className="w-full h-full object-cover" /> : <>{initialOf(n)}</>;
}

export function Modal({ id, onClose, children, widthClass = 'max-w-md', rounded = 'rounded-2xl', z = 'z-50' }: {
  id?: string; onClose: () => void; children: ReactNode; widthClass?: string; rounded?: string; z?: string;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      id={id}
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className={`fixed inset-0 ${z} bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4`}
    >
      <div className={`bg-white ${rounded} ${widthClass} w-full max-h-[92vh] overflow-y-auto shadow-xl`}>{children}</div>
    </div>
  );
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Tutup" className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer">
      <X className="w-4 h-4" />
    </button>
  );
}

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyanBrand';

export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-[11px] font-semibold text-red-600" role="alert">{errors[0]}</p>;
}

'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Download } from 'lucide-react';
import type { VoucherRow } from '@/lib/types';
import { formatDateLong } from '@/lib/format';
import { claimVoucherAction } from '@/actions/profile';
import { Modal } from './ui';
import { useToast, useUser } from './providers';

export type VoucherModalState = { mode: 'confirm' } | { mode: 'qr'; voucher: VoucherRow } | null;

/** Modal voucher kantin: konfirmasi tukar 200 poin (RPC atomik) → QR code verifikasi kasir. Dipakai Profil & Poin & Hadiah. */
export function VoucherModal({ state: initial, onClose }: { state: VoucherModalState; onClose: () => void }) {
  const user = useUser();
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [origin, setOrigin] = useState('');
  const [claimed, setClaimed] = useState<VoucherRow | null>(null);
  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => setClaimed(null), [initial]);

  if (!initial) return null;
  const state: NonNullable<VoucherModalState> = claimed ? { mode: 'qr', voucher: claimed } : initial;

  function confirmClaim() {
    startTransition(async () => {
      const r = await claimVoucherAction();
      if (r.ok) {
        setClaimed(r.voucher);
        toast(`Berhasil! 200 poin ditukar menjadi Voucher ${r.voucher.code}`);
        router.refresh();
      } else toast(r.error);
    });
  }

  return (
  <Modal id="voucherQrModal" onClose={onClose} widthClass="max-w-[360px]" rounded="rounded-3xl">
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 mx-auto flex items-center justify-center">
                <svg viewBox="0 0 80 88" className="w-full h-full" fill="none" aria-hidden="true">
                  <path d="M40 4L10 16V42C10 62 22.8 79.5 40 84C57.2 79.5 70 62 70 42V16L40 4Z" fill="#F97352" />
                  <path d="M40 11L16 20.5V41.5C16 57.5 26.2 71.5 40 75.5C53.8 71.5 64 57.5 64 41.5V20.5L40 11Z" fill="#26D6E8" />
                  <path d="M40 24C32.8 24 27 29.8 27 37C27 46.8 40 59 40 59C40 59 53 46.8 53 37C53 29.8 47.2 24 40 24Z" fill="#F97352" />
                  <circle cx="40" cy="36.5" r="5" fill="#FFFFFF" />
                </svg>
              </div>
              <div>
                <h3 className="text-[20px] font-extrabold text-slate-900">Voucher Makan Rp 10.000</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">Berlaku di seluruh Kantin Kampus (Kampus 1 &amp;<br />Kampus 2 Kajen/Bojong)</p>
              </div>

              {state.mode === 'confirm' ? (
                <div className="space-y-2 pt-1">
                  <p className="text-xs text-slate-700">Tukar <b>200 poin</b> Anda menjadi 1 voucher. Poin akan berkurang 200 dan tidak dapat dikembalikan.</p>
                  <button type="button" disabled={pending} onClick={confirmClaim} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm transition-colors cursor-pointer">{pending ? 'Memproses…' : 'Konfirmasi Klaim (Tukar 200 Poin)'}</button>
                  <button type="button" onClick={() => onClose()} className="w-full py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm transition-colors cursor-pointer">Batal</button>
                </div>
              ) : (
                <VoucherQr voucher={state.voucher} origin={origin} ownerName={user?.name ?? ""} onClose={onClose} />
              )}
            </div>
          </Modal>
  );
}

function VoucherQr({ voucher, origin, ownerName, onClose }: { voucher: VoucherRow; origin: string; ownerName: string; onClose: () => void }) {
  const toast = useToast();
  const url = `${origin}/verify-voucher/${voucher.code}`;
  const expired = voucher.status === 'AKTIF' && new Date(voucher.expires_at).getTime() < Date.now();

  async function copy() {
    try {
      await navigator.clipboard.writeText(voucher.code);
      toast(`Kode voucher ${voucher.code} berhasil disalin!`);
    } catch {
      toast('Salin manual kode voucher.');
    }
  }

  function download() {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="220" viewBox="0 0 420 220">' +
      '<rect width="420" height="220" rx="18" fill="#0B192C"/>' +
      '<rect x="14" y="14" width="392" height="192" rx="12" fill="#142030" stroke="#26D6E8" stroke-width="2"/>' +
      '<text x="30" y="48" fill="#26D6E8" font-family="sans-serif" font-size="13" font-weight="bold">SIKERANG • VOUCHER KANTIN KAMPUS</text>' +
      '<text x="30" y="84" fill="#FFFFFF" font-family="sans-serif" font-size="24" font-weight="bold">Voucher Makan Rp 10.000</text>' +
      `<text x="30" y="112" fill="#CBD5E1" font-family="sans-serif" font-size="12">Pemilik: ${ownerName.replace(/[<>&"]/g, '')}</text>` +
      '<rect x="30" y="132" width="360" height="36" rx="8" fill="#0B192C"/>' +
      `<text x="210" y="155" text-anchor="middle" fill="#67E8F9" font-family="monospace" font-size="16" font-weight="bold">${voucher.code}</text>` +
      '<text x="30" y="190" fill="#94A3B8" font-family="sans-serif" font-size="11">Berlaku di Kantin Kampus 1 &amp; Kampus 2 • 1x Pemakaian</text>' +
      '</svg>';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    a.download = `${voucher.code}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    toast(`Voucher ${voucher.code} berhasil diunduh!`);
  }

  return (
    <>
      <div className="qr-code-box w-36 h-36 mx-auto p-2 bg-white border border-slate-200 rounded-xl flex items-center justify-center">
        {origin ? <QRCodeSVG value={url} size={128} level="M" bgColor="#FFFFFF" fgColor="#0F172A" /> : null}
      </div>
      <div className="bg-slate-100 rounded-xl px-4 py-2.5 flex items-center justify-between">
        <span className="w-4" />
        <span id="voucherCodeText" className="font-mono text-xs sm:text-sm font-bold text-slate-900 tracking-wide">{voucher.code}</span>
        <button type="button" onClick={copy} className="text-slate-700 hover:text-slate-900 cursor-pointer" title="Salin Kode Voucher" aria-label="Salin Kode Voucher"><Copy className="w-4 h-4" /></button>
      </div>
      <p className="text-[11px] font-semibold text-slate-700">
        {voucher.status === 'TERPAKAI' ? 'Voucher sudah digunakan' : expired ? 'Voucher kedaluwarsa' : `Berlaku hingga: ${formatDateLong(voucher.expires_at)} • 1x Pemakaian`}
      </p>
      <div className="space-y-2 pt-1">
        <button type="button" onClick={download} className="w-full py-2.5 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"><Download className="w-4 h-4" />Simpan / Unduh Voucher</button>
        <button type="button" onClick={onClose} className="w-full py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm transition-colors cursor-pointer">Tutup</button>
      </div>
    </>
  );
}


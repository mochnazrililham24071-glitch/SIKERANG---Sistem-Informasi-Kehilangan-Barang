'use client';

import { useActionState } from 'react';
import { redeemVoucherAction } from '@/actions/voucher';
import type { ActionState } from '@/lib/types';

export function RedeemForm({ code, requiresPin }: { code: string; requiresPin: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(redeemVoucherAction, {});
  return (
    <form action={action} className="space-y-3 text-left">
      <input type="hidden" name="code" value={code} />
      {requiresPin && (
        <div>
          <label htmlFor="pin" className="block text-xs font-bold text-slate-900 mb-1.5">PIN Kasir</label>
          <input id="pin" name="pin" type="password" inputMode="numeric" autoComplete="off" required className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-cyanBrand" />
        </div>
      )}
      {state.error && <p role="alert" className="text-xs font-semibold text-coralBrand-text bg-coralBrand-soft border border-coralBrand-border rounded-xl px-3 py-2">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-sm cursor-pointer">
        {pending ? 'Memproses…' : 'Tandai Voucher Sudah Digunakan'}
      </button>
    </form>
  );
}

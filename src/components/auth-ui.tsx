'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { FieldError } from './ui';

export const authInput =
  'w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyanBrand';

export function Field({ label, name, type = 'text', placeholder, autoComplete, errors, required = true, hint, defaultValue, onChange }: {
  label: string; name: string; type?: string; placeholder?: string; autoComplete?: string; errors?: string[]; required?: boolean; hint?: string; defaultValue?: string; onChange?: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  return (
    <div>
      <label htmlFor={name} className="block text-xs font-bold text-slate-900 mb-1.5">
        {label}
        {!required && <span className="font-medium text-slate-500"> (opsional)</span>}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPw && show ? 'text' : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          defaultValue={defaultValue}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          className={`${authInput} ${isPw ? 'pr-11' : ''}`}
          aria-invalid={!!errors?.length}
        />
        {isPw && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer">
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {hint && !errors?.length && <p className="text-[11px] text-slate-500 mt-1">{hint}</p>}
      <FieldError errors={errors} />
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-4 h-4" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.5 5.8c4.4-4.1 6.8-10.1 6.8-17.2z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export function Alert({ kind, children }: { kind: 'error' | 'success'; children: React.ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${kind === 'error' ? 'bg-coralBrand-soft border-coralBrand-border text-coralBrand-text' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
      {children}
    </div>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="w-full py-3 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer">
      {children}
    </button>
  );
}

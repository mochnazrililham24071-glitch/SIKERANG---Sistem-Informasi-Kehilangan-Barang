/** Ilustrasi vektor barang (dipakai bila laporan tidak memiliki foto). Disalin dari prototipe. */
export type IllustrationKind = 'key' | 'wallet' | 'backpack' | 'ktm' | 'laptop' | 'generic';

export function illustrationForCategory(category: string): IllustrationKind {
  switch (category) {
    case 'Kunci':
      return 'key';
    case 'Dompet':
      return 'wallet';
    case 'Tas':
      return 'backpack';
    case 'Kartu Identitas':
      return 'ktm';
    case 'Elektronik':
      return 'laptop';
    default:
      return 'generic';
  }
}

export function ItemIllustration({ kind }: { kind: IllustrationKind }) {
  const common = { viewBox: '0 0 120 120', className: 'w-full h-full', fill: 'none', xmlns: 'http://www.w3.org/2000/svg', 'aria-hidden': true } as const;
  if (kind === 'key')
    return (
      <svg {...common}>
        <rect width="120" height="120" fill="#E3F6F8" />
        <circle cx="44" cy="48" r="18" stroke="#0D8A99" strokeWidth="7" fill="#FFFFFF" />
        <circle cx="44" cy="48" r="5" fill="#F97352" />
        <path d="M58 58L90 90M78 78L88 68M86 86L96 76" stroke="#0B192C" strokeWidth="7" strokeLinecap="round" />
      </svg>
    );
  if (kind === 'wallet')
    return (
      <svg {...common}>
        <rect width="120" height="120" fill="#FDF0EC" />
        <rect x="24" y="34" width="72" height="52" rx="10" fill="#8B4513" />
        <rect x="24" y="34" width="72" height="14" rx="6" fill="#A0522D" />
        <rect x="72" y="52" width="26" height="18" rx="5" fill="#D95A3B" />
        <circle cx="81" cy="61" r="3" fill="#FFF3EB" />
      </svg>
    );
  if (kind === 'backpack')
    return (
      <svg {...common}>
        <rect width="120" height="120" fill="#E8EEF5" />
        <path d="M46 34C46 25 74 25 74 34" stroke="#0B192C" strokeWidth="6" strokeLinecap="round" />
        <rect x="32" y="34" width="56" height="60" rx="16" fill="#1E3A5F" />
        <rect x="40" y="60" width="40" height="24" rx="8" fill="#0D8A99" />
        <line x1="46" y1="68" x2="74" y2="68" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (kind === 'ktm')
    return (
      <svg {...common}>
        <rect width="120" height="120" fill="#E3F6F8" />
        <rect x="22" y="34" width="76" height="52" rx="8" fill="#FFFFFF" stroke="#0D8A99" strokeWidth="3" />
        <rect x="22" y="34" width="76" height="14" rx="5" fill="#0B192C" />
        <circle cx="42" cy="64" r="9" fill="#26D6E8" />
        <rect x="58" y="57" width="28" height="5" rx="2.5" fill="#94A3B8" />
        <rect x="58" y="67" width="20" height="5" rx="2.5" fill="#CBD5E1" />
      </svg>
    );
  if (kind === 'generic')
    return (
      <svg {...common}>
        <rect width="120" height="120" fill="#EEF2F6" />
        <rect x="30" y="40" width="60" height="46" rx="8" fill="#0D8A99" />
        <rect x="30" y="40" width="60" height="14" rx="6" fill="#0A6E7A" />
        <rect x="52" y="62" width="16" height="6" rx="3" fill="#E3F6F8" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect width="120" height="120" fill="#EEF2F6" />
      <rect x="28" y="32" width="64" height="42" rx="6" fill="#0B192C" />
      <rect x="33" y="37" width="54" height="32" rx="3" fill="#26D6E8" fillOpacity="0.35" />
      <path d="M20 78H100L94 86H26L20 78Z" fill="#64748B" />
    </svg>
  );
}

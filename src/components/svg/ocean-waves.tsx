/** Ombak samudra pada banner sambutan (disalin 1:1 dari prototipe). */
export function OceanWaves() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none select-none" viewBox="0 0 720 160" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="oceanWaveBack" x1="220" y1="55" x2="720" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D8A99" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#26D6E8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#67F3FF" stopOpacity="0.30" />
        </linearGradient>
        <linearGradient id="oceanWaveFront" x1="280" y1="80" x2="720" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D8A99" stopOpacity="0.10" />
          <stop offset="55%" stopColor="#26D6E8" stopOpacity="0.30" />
          <stop offset="100%" stopColor="#0D8A99" stopOpacity="0.42" />
        </linearGradient>
      </defs>
      <path d="M180 160 C270 120, 355 142, 445 104 C535 66, 625 94, 720 56 L720 160 Z" fill="url(#oceanWaveBack)" />
      <path d="M240 160 C330 132, 415 148, 505 116 C590 86, 655 108, 720 82 L720 160 Z" fill="url(#oceanWaveFront)" />
      <path d="M265 138 C345 112, 425 132, 510 98 C590 66, 655 86, 720 58" stroke="#67F3FF" strokeOpacity="0.34" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M330 150 C405 128, 475 144, 555 116 C625 92, 675 106, 720 88" stroke="#FFFFFF" strokeOpacity="0.20" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="565" cy="64" r="3" fill="#67F3FF" fillOpacity="0.35" />
      <circle cx="628" cy="48" r="2.2" fill="#FFFFFF" fillOpacity="0.28" />
      <circle cx="672" cy="70" r="3.5" fill="#26D6E8" fillOpacity="0.32" />
    </svg>
  );
}

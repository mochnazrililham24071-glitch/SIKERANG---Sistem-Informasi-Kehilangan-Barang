// AUTO-EXTRACTED 1:1 dari prototipe terbaru (denah arsitektural Kampus 1 & Kampus 2, kanvas 800 x 540).
// Geometri gedung/jalan ada di sini; pin dinamis dari database disuntikkan lewat `pinMarkersSvg`.

export interface MapTheme {
  groundFill: string;
  courtyardFill: string;
  roadOuter: string;
  roadInner: string;
  bldgFill: string;
  bldgAccent: string;
  bldgMuted: string;
  bldgTealSoft: string;
  bldgStroke: string;
  bldgTealStroke: string;
  parkingFill: string;
  textFill: string;
  subTextFill: string;
  roadTextFill: string;
}

export function getMapTheme(isDark: boolean): MapTheme {
  return {
    groundFill: isDark ? '#112622' : '#D6ECE0',
    courtyardFill: isDark ? '#173630' : '#BCE3CD',
    roadOuter: isDark ? '#334863' : '#CBD5E1',
    roadInner: isDark ? '#162334' : '#FFFFFF',
    bldgFill: isDark ? '#1E3148' : '#F8FAFC',
    bldgAccent: isDark ? '#163D4C' : '#BDE6E9',
    bldgMuted: isDark ? '#24364D' : '#E2E7EE',
    bldgTealSoft: isDark ? '#193842' : '#DCECEB',
    bldgStroke: isDark ? '#6482A6' : '#0B192C',
    bldgTealStroke: isDark ? '#26D6E8' : '#0D8A99',
    parkingFill: isDark ? '#18283B' : '#F1F5F9',
    textFill: isDark ? '#FFFFFF' : '#0B192C',
    subTextFill: isDark ? '#CBD5E1' : '#334155',
    roadTextFill: isDark ? '#F1F5F9' : '#1E293B',
  };
}

/** Pin lokasi (bentuk & ukuran sama dengan prototipe terbaru). */
export function buildPinSvg(id: string, type: 'kehilangan' | 'temuan', pinX: number, pinY: number, selected: boolean): string {
  const fill = type === 'kehilangan' ? '#D6512E' : '#0D8A99';
  const ring = selected ? `<circle cx="${pinX}" cy="${pinY - 11}" r="20" fill="${fill}" fill-opacity="0.25" stroke="${fill}" stroke-width="1.8"/>` : '';
  return (
    `<g class="cursor-pointer" data-pin-id="${id}" role="button" aria-label="Pin lokasi">` +
    ring +
    `<path d="M${pinX} ${pinY - 26}C${pinX - 9.5} ${pinY - 26} ${pinX - 15.5} ${pinY - 19} ${pinX - 15.5} ${pinY - 11.5}C${pinX - 15.5} ${pinY - 2} ${pinX} ${pinY + 8} ${pinX} ${pinY + 8}C${pinX} ${pinY + 8} ${pinX + 15.5} ${pinY - 2} ${pinX + 15.5} ${pinY - 11.5}C${pinX + 15.5} ${pinY - 19} ${pinX + 9.5} ${pinY - 26} ${pinX} ${pinY - 26}Z" fill="${fill}" stroke="#FFFFFF" stroke-width="2.4"/>` +
    `<circle cx="${pinX}" cy="${pinY - 12}" r="4.2" fill="#FFFFFF"/></g>`
  );
}

export function buildCampusMapSvg(isKampus2: boolean, theme: MapTheme, pinMarkersSvg: string): string {
  const { groundFill, courtyardFill, roadOuter, roadInner, bldgFill, bldgAccent, bldgMuted, bldgTealSoft, bldgStroke, bldgTealStroke, parkingFill, textFill, subTextFill, roadTextFill } = theme;
  const k2PinsSvg = pinMarkersSvg;
  const k1PinsSvg = pinMarkersSvg;
  if (isKampus2) {
    return (
'<svg viewBox="0 0 800 540" class="w-full h-full max-w-[740px]" fill="none" xmlns="http://www.w3.org/2000/svg">' +
              '<rect x="28" y="20" width="744" height="444" rx="22" fill="' + groundFill + '" stroke="' + bldgStroke + '" stroke-width="1.4" stroke-opacity="0.45"/>' +

              '<path d="M16 500H784" stroke="' + roadOuter + '" stroke-width="24"/>' +
              '<path d="M16 500H784" stroke="' + roadInner + '" stroke-width="18"/>' +
              '<path d="M274 500H776" stroke="#64748B" stroke-dasharray="10 7" stroke-width="1.5"/>' +
              '<rect x="34" y="490" width="232" height="20" rx="4" fill="' + roadInner + '"/>' +
              '<text x="150" y="503.5" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.5" font-weight="800" fill="' + roadTextFill + '">JL. PAHLAWAN KM. 5 ROWOLAKU</text>' +

              '<path d="M400 456V120M82 120H718M82 224H718M82 328H718M82 120V328M718 120V328" stroke="' + roadOuter + '" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M400 456V120M82 120H718M82 224H718M82 328H718M82 120V328M718 120V328" stroke="' + roadInner + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +

              '<rect x="334" y="452" width="132" height="23" rx="6" fill="#0D8A99"/>' +
              '<text x="400" y="467" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="800" fill="#FFFFFF">GERBANG UTAMA K2</text>' +

              '<rect x="44" y="36" width="228" height="68" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="158" y="66" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">Rumah Susun Ma\'had Al-Jami\'ah</text>' +
              '<text x="158" y="83" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Asrama Mahasiswa (Rusunawa)</text>' +

              '<rect x="286" y="36" width="228" height="68" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="400" y="66" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Kantin &amp; Koperasi</text>' +
              '<text x="400" y="83" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Kuliner Kampus 2</text>' +

              '<rect x="528" y="36" width="228" height="68" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="642" y="66" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Perpustakaan Kampus</text>' +
              '<text x="642" y="83" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Perpustakaan UIN Gus Dur</text>' +

              '<rect x="44" y="138" width="154" height="70" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="121" y="169" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Gedung FTIK</text>' +
              '<text x="121" y="186" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Tarbiyah &amp; Keguruan</text>' +

              '<rect x="212" y="138" width="208" height="70" rx="10" fill="' + bldgAccent + '" stroke="' + bldgTealStroke + '" stroke-width="1.9"/>' +
              '<text x="316" y="169" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">Gedung Perkuliahan</text>' +
              '<text x="316" y="186" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">Terpadu (GPT)</text>' +

              '<rect x="434" y="138" width="154" height="70" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="511" y="169" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Gedung FEBI</text>' +
              '<text x="511" y="186" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Ekonomi &amp; Bisnis</text>' +

              '<rect x="602" y="138" width="154" height="70" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="679" y="169" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Gedung FASYA</text>' +
              '<text x="679" y="186" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Fakultas Syariah</text>' +

              '<rect x="44" y="242" width="168" height="70" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="128" y="273" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Gedung FUAD</text>' +
              '<text x="128" y="290" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Ushuluddin &amp; Dakwah</text>' +

              '<rect x="226" y="242" width="167" height="70" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="309.5" y="273" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11.5" font-weight="800" fill="' + textFill + '">Gedung Student Centre</text>' +
              '<text x="309.5" y="290" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11" font-weight="700" fill="' + subTextFill + '">(GSC)</text>' +

              '<rect x="407" y="242" width="167" height="70" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.6"/>' +
              '<text x="490.5" y="273" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">Student Centre</text>' +
              '<text x="490.5" y="290" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">(UKM &amp; Ormawa)</text>' +

              '<rect x="588" y="242" width="168" height="70" rx="10" fill="' + bldgAccent + '" stroke="' + bldgTealStroke + '" stroke-width="1.9"/>' +
              '<text x="672" y="273" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Masjid Kampus</text>' +
              '<text x="672" y="290" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="700" fill="' + subTextFill + '">UIN Gus Dur</text>' +

              '<rect x="44" y="346" width="168" height="74" rx="10" fill="' + courtyardFill + '" stroke="' + bldgStroke + '" stroke-dasharray="5 3" stroke-width="1.6"/>' +
              '<text x="128" y="379" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Taman</text>' +
              '<text x="128" y="396" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Kampus 2</text>' +

              '<rect x="226" y="346" width="348" height="74" rx="10" fill="' + bldgAccent + '" stroke="' + bldgTealStroke + '" stroke-width="1.9"/>' +
              '<text x="400" y="379" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="13" font-weight="800" fill="' + textFill + '">Gedung Rektorat &amp; GLT</text>' +
              '<text x="400" y="397" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Pusat Administrasi &amp; Laboratorium Terpadu</text>' +

              '<rect x="588" y="346" width="168" height="74" rx="10" fill="' + parkingFill + '" stroke="' + bldgStroke + '" stroke-dasharray="5 3" stroke-width="1.6"/>' +
              '<text x="672" y="379" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Area Parkir Utama</text>' +
              '<text x="672" y="396" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Parkir Kampus 2</text>' +

              k2PinsSvg +
            '</svg>'
    );
  }
  return (
'<svg viewBox="0 0 800 540" class="w-full h-full max-w-[740px]" fill="none" xmlns="http://www.w3.org/2000/svg">' +
              // Outer Soft Mint Campus Ground
              '<rect x="28" y="20" width="744" height="444" rx="22" fill="' + groundFill + '" stroke="' + bldgStroke + '" stroke-width="1.4" stroke-opacity="0.45"/>' +

              // Bottom Main Street: JL. KUSUMABANGSA NO. 9 — PANJANG BARU, PEKALONGAN
              '<path d="M16 500H784" stroke="' + roadOuter + '" stroke-width="24"/>' +
              '<path d="M16 500H784" stroke="' + roadInner + '" stroke-width="18"/>' +
              '<path d="M34 500H766" stroke="#64748B" stroke-dasharray="10 7" stroke-width="1.5"/>' +
              '<rect x="94" y="490" width="212" height="20" rx="4" fill="' + roadInner + '"/>' +
              '<text x="200" y="503.5" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.5" font-weight="800" fill="' + roadTextFill + '">JL. KUSUMABANGSA NO. 9</text>' +
              '<rect x="494" y="490" width="220" height="20" rx="4" fill="' + roadInner + '"/>' +
              '<text x="604" y="503.5" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.5" font-weight="800" fill="' + roadTextFill + '">PANJANG BARU, PEKALONGAN</text>' +

              // Internal Campus Road Network (White with crisp outer border)
              '<path d="M400 456V328M244 114V328H590V128M244 156H590M244 242H658M362 156V328M482 156V328" stroke="' + roadOuter + '" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M400 456V328M244 114V328H590V128M244 156H590M244 242H658M362 156V328M482 156V328" stroke="' + roadInner + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +

              // Gate Pill Badge: GERBANG KAMPUS 1
              '<rect x="334" y="452" width="132" height="23" rx="6" fill="#0D8A99"/>' +
              '<text x="400" y="467" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="800" fill="#FFFFFF">GERBANG KAMPUS 1</text>' +

              // 1. Area Parkir (Parkir Motor & Mobil)
              '<rect x="190" y="62" width="128" height="52" rx="10" fill="' + bldgTealSoft + '" stroke="' + bldgTealStroke + '" stroke-width="1.8"/>' +
              '<text x="254" y="85" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Area Parkir</text>' +
              '<text x="254" y="101" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Parkir Motor &amp; Mobil</text>' +

              // 2. Kantin (Kantin Kampus 1)
              '<rect x="328" y="62" width="82" height="52" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.8"/>' +
              '<text x="369" y="85" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Kantin</text>' +
              '<text x="369" y="101" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Kantin Kampus 1</text>' +

              // 3. Gedung E (Laboratorium)
              '<rect x="540" y="38" width="100" height="92" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.8"/>' +
              '<text x="590" y="81" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Gedung E</text>' +
              '<text x="590" y="98" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="600" fill="' + subTextFill + '">Laboratorium</text>' +

              // 4. Musholla (Musholla & Tempat Ibadah)
              '<rect x="658" y="78" width="96" height="74" rx="10" fill="' + bldgAccent + '" stroke="' + bldgTealStroke + '" stroke-width="1.8"/>' +
              '<text x="706" y="107" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Musholla</text>' +
              '<text x="706" y="122" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Musholla &amp;</text>' +
              '<text x="706" y="135" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Tempat Ibadah</text>' +

              // 5. Auditorium & Aula Utama (Kampus 1 UIN Gus Dur)
              '<rect x="60" y="222" width="134" height="72" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.8"/>' +
              '<text x="127" y="247" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">Auditorium &amp;</text>' +
              '<text x="127" y="263" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">Aula Utama</text>' +
              '<text x="127" y="279" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Kampus 1 UIN Gus Dur</text>' +

              // 6. Rektorat (Gedung Rektorat Utama)
              '<rect x="274" y="194" width="136" height="96" rx="10" fill="' + bldgAccent + '" stroke="' + bldgTealStroke + '" stroke-width="1.9"/>' +
              '<text x="342" y="233" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="13" font-weight="800" fill="' + textFill + '">Rektorat</text>' +
              '<text x="342" y="250" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Gedung Rektorat</text>' +
              '<text x="342" y="263" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Utama</text>' +

              // 7. Gedung B (Gedung Perkuliahan)
              '<rect x="426" y="194" width="100" height="96" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.8"/>' +
              '<text x="476" y="233" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">Gedung B</text>' +
              '<text x="476" y="250" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Gedung</text>' +
              '<text x="476" y="263" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="600" fill="' + subTextFill + '">Perkuliahan</text>' +

              // 8. Gedung AKMA (Akademik & Kemahasiswaan)
              '<rect x="542" y="194" width="100" height="96" rx="10" fill="' + bldgMuted + '" stroke="' + bldgStroke + '" stroke-width="1.8"/>' +
              '<text x="592" y="226" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">Gedung</text>' +
              '<text x="592" y="241" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="' + textFill + '">AKMA</text>' +
              '<text x="592" y="257" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.2" font-weight="600" fill="' + subTextFill + '">Akademik &amp;</text>' +
              '<text x="592" y="269" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.2" font-weight="600" fill="' + subTextFill + '">Kemahasiswaan</text>' +

              // 9. UKM (Unit Kegiatan Mahasiswa)
              '<rect x="658" y="182" width="96" height="92" rx="10" fill="' + bldgFill + '" stroke="' + bldgStroke + '" stroke-width="1.8"/>' +
              '<text x="706" y="219" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12.5" font-weight="800" fill="' + textFill + '">UKM</text>' +
              '<text x="706" y="235" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.2" font-weight="600" fill="' + subTextFill + '">Unit Kegiatan</text>' +
              '<text x="706" y="248" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.2" font-weight="600" fill="' + subTextFill + '">Mahasiswa</text>' +

              // Interactive SIKERANG Pins
              k1PinsSvg +
            '</svg>'
  );
}

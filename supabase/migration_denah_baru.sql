-- =============================================================================
-- MIGRASI OPSIONAL: sinkronkan laporan LAMA dengan daftar gedung & denah kampus terbaru.
-- Jalankan HANYA bila database Anda sudah berisi laporan yang dibuat dengan nama gedung versi lama.
-- Proyek baru / database kosong tidak perlu menjalankan file ini.
-- =============================================================================
update public.items i
   set building_zone = m.new_name,
       pin_x = m.pin_x,
       pin_y = m.pin_y
  from (values
  ('Kampus 1', 'Gedung Pascasarjana (S2 & S3)', 'Rektorat', 398, 200),
  ('Kampus 1', 'Auditorium & Aula Utama', 'Auditorium & Aula Utama', 182, 228),
  ('Kampus 1', 'Gedung Admisi & Lab Komputer', 'Gedung E', 628, 44),
  ('Kampus 1', 'Mushola & Perpustakaan Kampus 1', 'Musholla', 742, 84),
  ('Kampus 1', 'Kantin Kampus 1 & Area Istirahat', 'Kantin', 398, 68),
  ('Kampus 1', 'Area Parkir Kampus 1', 'Area Parkir', 306, 68),
  ('Kampus 1', 'Halaman Tengah & Gerbang Utama K1', 'Gerbang Kampus 1', 400, 452),
  ('Kampus 2', 'Gedung Rektorat', 'Gedung Rektorat & GLT', 550, 366),
  ('Kampus 2', 'Gedung Perkuliahan Terpadu (GPT)', 'Gedung Perkuliahan Terpadu (GPT)', 398, 158),
  ('Kampus 2', 'Gedung Lab Terpadu (GLT)', 'Gedung Rektorat & GLT', 550, 366),
  ('Kampus 2', 'Gedung FTIK (Tarbiyah & Keguruan)', 'Gedung FTIK', 178, 158),
  ('Kampus 2', 'Gedung FEBI (Ekonomi & Bisnis Islam)', 'Gedung FEBI', 568, 158),
  ('Kampus 2', 'Gedung FASYA (Fakultas Syariah)', 'Gedung FASYA', 736, 158),
  ('Kampus 2', 'Gedung FUAD (Ushuluddin, Adab & Dakwah)', 'Gedung FUAD', 192, 262),
  ('Kampus 2', 'Gedung Student Centre (GSC)', 'Gedung Student Centre (GSC)', 373, 262),
  ('Kampus 2', 'Student Centre (UKM)', 'Student Centre (UKM & Ormawa)', 554, 262),
  ('Kampus 2', 'Rumah Susun Ma''had Al-Jami''ah', 'Rumah Susun Ma''had Al-Jami''ah', 248, 56),
  ('Kampus 2', 'Perpustakaan Pusat UIN Gus Dur', 'Perpustakaan Kampus', 732, 56),
  ('Kampus 2', 'Masjid Kampus UIN Gus Dur', 'Masjid Kampus', 736, 262),
  ('Kampus 2', 'Kantin & Koperasi Kampus 2', 'Kantin & Koperasi', 490, 56),
  ('Kampus 2', 'Area Parkir Utama Kampus 2', 'Area Parkir Utama', 736, 366),
  ('Kampus 2', 'Taman & Plaza Kampus 2', 'Taman', 192, 366)
  ) as m(campus, old_name, new_name, pin_x, pin_y)
 where i.campus = m.campus
   and i.building_zone = m.old_name;

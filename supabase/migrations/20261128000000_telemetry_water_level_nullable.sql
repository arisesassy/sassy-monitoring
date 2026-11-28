-- =====================================================
-- Migrasi: buat telemetry.water_level menjadi opsional
--
-- Firmware ESP32 tidak menggunakan sensor level air dan tidak
-- pernah mengirim field water_level pada POST telemetri.
-- Kolom tetap dipertahankan (data historis), namun tidak lagi
-- wajib sehingga insert tanpa field tersebut tidak ditolak.
-- Jalankan lewat Supabase CLI (`supabase db push`) atau SQL Editor.
-- =====================================================

ALTER TABLE public.telemetry
  ALTER COLUMN water_level DROP NOT NULL;

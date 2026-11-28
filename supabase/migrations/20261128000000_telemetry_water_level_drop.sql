-- =====================================================
-- Migrasi: hapus kolom telemetry.water_level
--
-- Firmware ESP32 tidak menggunakan sensor level air dan tidak
-- pernah mengirim field water_level pada POST telemetri.
-- Dashboard juga sudah tidak lagi menampilkan level air,
-- sehingga kolom ini dihapus sepenuhnya beserta datanya.
-- Jalankan lewat Supabase CLI (`supabase db push`) atau SQL Editor.
-- =====================================================

ALTER TABLE public.telemetry DROP COLUMN IF EXISTS water_level;

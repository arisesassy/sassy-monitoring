-- =====================================================
-- Migrasi: selaraskan schema web dengan kontrak firmware
-- Sumber: 03-Kontrak-Web-SASSY.md (firmware `program/s3-bringup`).
-- Web ngikut firmware. `water_level` TETAP dihapus: firmware tidak
-- boleh mengirim field itu ke PostgREST.
-- Jalankan lewat Supabase CLI (`supabase db push`) atau SQL Editor.
-- =====================================================

-- 1. session_control: vocabulary status firmware
--    Siap / Proses / LOCKOUT / SELESAI
UPDATE public.session_control
SET status = CASE status
  WHEN 'running' THEN 'Proses'
  WHEN 'paused' THEN 'LOCKOUT'
  WHEN 'stopped' THEN 'Siap'
  ELSE 'Siap'
END;

ALTER TABLE public.session_control
  ALTER COLUMN status SET DEFAULT 'Siap';

ALTER TABLE public.session_control
  DROP CONSTRAINT IF EXISTS valid_session_control_status;
ALTER TABLE public.session_control
  ADD CONSTRAINT valid_session_control_status
  CHECK (status IN ('Siap', 'Proses', 'LOCKOUT', 'SELESAI'));

-- 2. material_type: firmware memakai KAIN / KULIT (huruf besar)
UPDATE public.session_control
SET material_type = upper(material_type)
WHERE material_type IS NOT NULL;
UPDATE public.telemetry
SET material_type = upper(material_type)
WHERE material_type IS NOT NULL;
UPDATE public.sessions
SET material_type = upper(material_type)
WHERE material_type IS NOT NULL;

ALTER TABLE public.session_control
  DROP CONSTRAINT IF EXISTS valid_session_control_material;
ALTER TABLE public.session_control
  ADD CONSTRAINT valid_session_control_material
  CHECK (material_type IS NULL OR material_type IN ('KAIN', 'KULIT'));

ALTER TABLE public.telemetry
  DROP CONSTRAINT IF EXISTS valid_telemetry_material;
ALTER TABLE public.telemetry
  ADD CONSTRAINT valid_telemetry_material
  CHECK (material_type IN ('KAIN', 'KULIT'));

ALTER TABLE public.sessions
  DROP CONSTRAINT IF EXISTS valid_sessions_material;
ALTER TABLE public.sessions
  ADD CONSTRAINT valid_sessions_material
  CHECK (material_type IN ('KAIN', 'KULIT'));

-- 3. telemetry.machine_status: tambah LOCKOUT.
--    Nilai lama tetap diterima supaya baris historis/dummy tidak gagal.
ALTER TABLE public.telemetry
  DROP CONSTRAINT IF EXISTS valid_machine_status;
ALTER TABLE public.telemetry
  ADD CONSTRAINT valid_machine_status
  CHECK (machine_status IN ('Sedang Proses', 'LOCKOUT', 'Selesai', 'Mesin Mati', 'Mesin Siap', 'Jeda'));

-- 4. Durasi firmware 30–240 menit. Tolak di luar range (bukan clamp).
ALTER TABLE public.session_control
  DROP CONSTRAINT IF EXISTS valid_session_control_duration;
ALTER TABLE public.session_control
  ADD CONSTRAINT valid_session_control_duration
  CHECK (
    duration_minutes IS NULL
    OR duration_minutes BETWEEN 30 AND 240
  );

-- 5. telemetry.session_id = sessions.session_code.
--    Tidak ada perubahan kolom; dicatat supaya jelas saat baca kontrak.

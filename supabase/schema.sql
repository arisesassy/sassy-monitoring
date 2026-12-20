-- =====================================================
-- SASSY IoT Monitoring — Schema Lengkap (final-state)
-- =====================================================
-- Snapshot keadaan production per 2026-12-09, diverifikasi
-- lewat Supabase CLI (`supabase db query --remote`):
--   schema awal (file ini versi lama)
--   + 20261027000000_session_control.sql
--   + 20261128000000_telemetry_water_level_drop.sql
--   + 20261208000000_contract_alignment.sql
--
-- Jalankan SEKALI di project Supabase kosong (SQL Editor),
-- atau jadikan referensi keadaan database sekarang.
-- TIDAK dirancang untuk menimpa data production yang berjalan.
--
-- Catatan perbedaan dari file versi lama:
--   - telemetry.water_level sudah dihapus (migrasi 20261128).
--   - telemetry.machine_status menerima 'LOCKOUT' (kontrak firmware).
--   - material_type telemetry/sessions/session_control: 'KAIN'|'KULIT'.
--     pid_parameters tetap 'Kain'|'Kulit' (sesuai data production).
--   - session_control.status: 'Siap'|'Proses'|'LOCKOUT'|'SELESAI'.
--   - durasi session_control: 30–240 menit atau NULL.
--   - Trigger updated_at pid_parameters TIDAK ada di production,
--     jadi tidak dibuat ulang di sini (fungsi tetap disertakan).
--   - Index pid_parameters_material_status_idx juga tidak ada
--     di production, jadi tidak disertakan.
-- =====================================================

-- =====================================================
-- Function: Auto-update updated_at timestamp
-- (ada di production; saat ini tidak dipakai trigger mana pun)
-- =====================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Table: telemetry
-- Purpose: Store real-time telemetry data from ESP32
-- =====================================================
CREATE TABLE IF NOT EXISTS public.telemetry (
  id BIGSERIAL PRIMARY KEY,
  session_id VARCHAR(50) NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Temperature readings
  temp_actual NUMERIC(5,2) NOT NULL, -- Average of PT100-1 and PT100-2
  temp_pt100_1 NUMERIC(5,2) NOT NULL,
  temp_pt100_2 NUMERIC(5,2) NOT NULL,
  temp_target NUMERIC(5,2) NOT NULL,

  -- Process state
  process_progress NUMERIC(5,2) NOT NULL DEFAULT 0, -- Percentage (0-100)
  remaining_time_seconds INTEGER NOT NULL DEFAULT 0,

  -- Machine state (kontrak firmware)
  machine_status VARCHAR(50) NOT NULL,
  burner1_active BOOLEAN NOT NULL DEFAULT false,
  burner2_active BOOLEAN NOT NULL DEFAULT false,

  -- PID output
  pid_output_percent NUMERIC(5,2) NOT NULL DEFAULT 0,

  -- Session configuration
  material_type VARCHAR(20) NOT NULL, -- 'KAIN' or 'KULIT'
  duration_minutes INTEGER NOT NULL,

  CONSTRAINT session_id_idx UNIQUE (session_id, timestamp),
  CONSTRAINT valid_machine_status
    CHECK (machine_status IN ('Sedang Proses', 'LOCKOUT', 'Selesai', 'Mesin Mati', 'Mesin Siap', 'Jeda')),
  CONSTRAINT valid_telemetry_material
    CHECK (material_type IN ('KAIN', 'KULIT'))
);

ALTER TABLE public.telemetry ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on telemetry" ON public.telemetry;
CREATE POLICY "Allow public read on telemetry"
  ON public.telemetry FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow public insert on telemetry" ON public.telemetry;
CREATE POLICY "Allow public insert on telemetry"
  ON public.telemetry FOR INSERT
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.telemetry TO anon, authenticated;

-- Enable Realtime for telemetry table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'telemetry') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.telemetry;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS telemetry_session_id_idx ON public.telemetry(session_id);
CREATE INDEX IF NOT EXISTS telemetry_timestamp_idx ON public.telemetry(timestamp DESC);

-- =====================================================
-- Table: pid_parameters
-- Purpose: Store PID tuning parameters (active & pending)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.pid_parameters (
  id BIGSERIAL PRIMARY KEY,
  material_type VARCHAR(20) NOT NULL, -- 'Kain' or 'Kulit' (tetap title-case, sesuai production)

  -- PID coefficients
  kp NUMERIC(10,4) NOT NULL,
  ki NUMERIC(10,4) NOT NULL,
  kd NUMERIC(10,4) NOT NULL,

  -- Status: 'active' (currently used by ESP32), 'pending_review' (awaiting admin approval)
  status VARCHAR(20) NOT NULL DEFAULT 'pending_review',

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by VARCHAR(100) -- Admin username or 'fastapi-training'
);

-- Only one active PID parameter per material_type
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_pid_idx
  ON public.pid_parameters (material_type)
  WHERE status = 'active';

ALTER TABLE public.pid_parameters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on pid_parameters" ON public.pid_parameters;
CREATE POLICY "Allow public read on pid_parameters"
  ON public.pid_parameters FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated write pid_parameters" ON public.pid_parameters;
CREATE POLICY "Authenticated write pid_parameters"
  ON public.pid_parameters FOR INSERT TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated update pid_parameters" ON public.pid_parameters;
CREATE POLICY "Authenticated update pid_parameters"
  ON public.pid_parameters FOR UPDATE TO authenticated
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated delete pid_parameters" ON public.pid_parameters;
CREATE POLICY "Authenticated delete pid_parameters"
  ON public.pid_parameters FOR DELETE TO authenticated
  USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pid_parameters TO anon, authenticated, service_role;

-- Enable Realtime for pid_parameters table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'pid_parameters') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.pid_parameters;
  END IF;
END $$;

-- =====================================================
-- Table: sessions
-- Purpose: Store summary of completed/stopped sessions
-- =====================================================
CREATE TABLE IF NOT EXISTS public.sessions (
  id BIGSERIAL PRIMARY KEY,
  session_code VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'S-02N'

  -- Session configuration
  material_type VARCHAR(20) NOT NULL, -- 'KAIN' or 'KULIT'
  target_temp NUMERIC(5,2) NOT NULL,
  duration_minutes INTEGER NOT NULL,

  -- Session result
  status VARCHAR(20) NOT NULL, -- 'Selesai', 'Dihentikan'
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT valid_sessions_material
    CHECK (material_type IN ('KAIN', 'KULIT'))
);

ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated access sessions" ON public.sessions;
CREATE POLICY "Authenticated access sessions"
  ON public.sessions FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sessions TO authenticated;

CREATE INDEX IF NOT EXISTS sessions_started_at_idx ON public.sessions(started_at DESC);

-- =====================================================
-- Table: session_control
-- Purpose: Kontrol live satu baris (id=1) yang dibaca ESP32
-- dan ditulis dashboard. Terpisah dari sessions (log riwayat).
-- =====================================================
CREATE TABLE IF NOT EXISTS public.session_control (
  id INT PRIMARY KEY DEFAULT 1,
  status VARCHAR(20) NOT NULL DEFAULT 'Siap', -- 'Siap'|'Proses'|'LOCKOUT'|'SELESAI'
  target_temp NUMERIC(5,2),
  duration_minutes INTEGER,
  material_type VARCHAR(20),
  version BIGINT NOT NULL DEFAULT 0,
  updated_by VARCHAR(20),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT valid_session_control_status
    CHECK (status IN ('Siap', 'Proses', 'LOCKOUT', 'SELESAI')),
  CONSTRAINT valid_session_control_material
    CHECK (material_type IS NULL OR material_type IN ('KAIN', 'KULIT')),
  CONSTRAINT valid_session_control_duration
    CHECK (duration_minutes IS NULL OR duration_minutes BETWEEN 30 AND 240)
);

INSERT INTO public.session_control (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.session_control ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated access session_control" ON public.session_control;
CREATE POLICY "Authenticated access session_control"
  ON public.session_control FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.session_control TO authenticated;

-- Realtime untuk session_control
ALTER TABLE public.session_control REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'session_control') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.session_control;
  END IF;
END $$;

-- =====================================================
-- Sequence privileges (telemetry/pid_parameters/sessions id)
-- =====================================================
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;

-- =====================================================
-- Initial Data: Seed active PID parameters (idempotent)
-- Sama persis dengan production: 'Kain' dan 'Kulit' title-case.
-- =====================================================
INSERT INTO public.pid_parameters (material_type, kp, ki, kd, status, created_by)
SELECT 'Kain', 8.0, 0.08, 10.0, 'active', 'system-init'
WHERE NOT EXISTS (SELECT 1 FROM public.pid_parameters WHERE material_type = 'Kain' AND status = 'active');

INSERT INTO public.pid_parameters (material_type, kp, ki, kd, status, created_by)
SELECT 'Kulit', 6.5, 0.05, 8.0, 'active', 'system-init'
WHERE NOT EXISTS (SELECT 1 FROM public.pid_parameters WHERE material_type = 'Kulit' AND status = 'active');

-- =====================================================
-- Success message
-- =====================================================
DO $$
BEGIN
  RAISE NOTICE 'SASSY IoT Database Schema created successfully!';
  RAISE NOTICE 'Tables: telemetry, pid_parameters, sessions, session_control';
  RAISE NOTICE 'Realtime enabled on: telemetry, pid_parameters, session_control';
END $$;

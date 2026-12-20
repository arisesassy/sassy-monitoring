-- FastAPI training memakai kunci service_role untuk membaca telemetri,
-- mengarsipkan usulan pending_review lama, dan menulis usulan PID baru.
-- service_role memang melewati RLS, tetapi tetap membutuhkan privilege
-- tabel/sequence secara eksplisit pada proyek dengan auto-expose nonaktif.
-- Tanpa grant ini PostgREST menolak INSERT dengan error 42501.

GRANT SELECT, INSERT, UPDATE ON public.pid_parameters TO service_role;
GRANT SELECT ON public.telemetry TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.pid_parameters_id_seq TO service_role;

NOTIFY pgrst, 'reload schema';

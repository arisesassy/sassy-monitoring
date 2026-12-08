# Changelog untuk Firmware ESP32 — Desember 2026

**Tanggal:** 8 Desember 2026  
**Target:** Arif (IoT Engineer)  
**Proyek:** SASSY Monitoring (`kvxqbuhzkluxeeyhvliy`)

---

## Perubahan Database & Kontrak Web ↔ Firmware

Backend web sudah diselaraskan dengan kontrak firmware (`03-Kontrak-Web-SASSY.md`). Migrasi database sudah diterapkan ke Supabase production. Firmware **harus** menyesuaikan payload HTTP POST agar kompatibel.

### 1. Kolom `telemetry.water_level` — **DIHAPUS PERMANEN**

**Status:** Kolom sudah di-drop dari database sejak migrasi `20261128000000_telemetry_water_level_drop.sql`.

**Firmware WAJIB:**
- **JANGAN** kirim field `water_level` dalam payload POST ke `/rest/v1/telemetry`.
- PostgREST akan **reject seluruh insert** jika ada kolom tak dikenal.

**Payload lama (❌ GAGAL):**
```json
{
  "session_id": "SESI-20261208-094500",
  "temp_actual": 95.2,
  "water_level": null,  // ❌ kolom ini tidak ada lagi
  "machine_status": "Sedang Proses",
  ...
}
```

**Payload baru (✅ BENAR):**
```json
{
  "session_id": "SESI-20261208-094500",
  "temp_actual": 95.2,
  // water_level dihapus sepenuhnya
  "machine_status": "Sedang Proses",
  ...
}
```

**Referensi kode:** hapus baris yang menulis `water_level` ke JSON payload (cari `water_level` atau `"water_level"` di `main.cpp`).

---

### 2. Vocabulary `session_control.status` — **BARU**

**Status:** Database sekarang memakai vocabulary firmware, bukan vocabulary web lama.

| Web Lama | Firmware (Kontrak) | Makna |
|---|---|---|
| `idle` | `Siap` | Standby, belum ada sesi |
| `running` | `Proses` | Sesi aktif, sequence jalan |
| `paused` | `LOCKOUT` | Jeda paksa (flame out, ign fail, manual) |
| `stopped` | `Siap` | Reset dari LOCKOUT/DONE |

**Firmware polling `session_control`:**
```cpp
// Baca status dari row id=1
// Kolom: status, target_temp, duration_minutes, material_type, version
if (statusStr == "Proses" && version > lastVersion) {
  seqStart();  // mulai sequence
} else if (statusStr == "LOCKOUT") {
  seqLockout();  // abort & tutup gas
} else if (statusStr == "Siap" && seqState == LOCKOUT) {
  reset();  // reset dari lockout, kembali ke splash
}
```

**Firmware menulis heartbeat standby:**
```cpp
// Tiap 10 detik saat idle/stopped
supabase.from("session_control")
  .update({ updated_by: "device:idle:<air>", updated_at: now })
  .eq("id", 1);
```

**Firmware menulis status pause (flame out / ign fail):**
```cpp
// Saat flame out terdeteksi saat RUN
supabase.from("session_control")
  .update({ 
    status: "LOCKOUT",
    updated_by: "device:flame_out",
    updated_at: now,
    version: unixtime
  })
  .eq("id", 1);
```

Vocabulary `LOCKOUT` menggantikan `paused`. Web dashboard memetakan `LOCKOUT → Jeda` untuk UI, tapi database menyimpan `LOCKOUT`.

---

### 3. Field `material_type` — **UPPERCASE WAJIB**

**Status:** Database sekarang enforce `KAIN` / `KULIT` (huruf besar semua). CHECK constraint akan reject `Kain` / `Kulit`.

**Firmware polling parameter:**
```cpp
// Baca material_type dari session_control
if (materialType == "KAIN") {
  cfgTemp = 100;
  cfgMedia = MEDIA_KAIN;
} else if (materialType == "KULIT") {
  cfgTemp = 60;
  cfgMedia = MEDIA_KULIT;
}
```

**Firmware menulis telemetri:**
```json
{
  "material_type": "KAIN",  // ✅ UPPERCASE
  ...
}
```

**Firmware menulis session_control (jika ada):**
```json
{
  "material_type": "KULIT",  // ✅ UPPERCASE
  ...
}
```

Kalau firmware punya variabel string `"Kain"` / `"Kulit"`, ubah jadi `"KAIN"` / `"KULIT"` atau panggil `.toUpperCase()` / `toUpper()` sebelum POST.

---

### 4. Vocabulary `telemetry.machine_status` — **TAMBAH `LOCKOUT`**

**Status:** Kolom `machine_status` sekarang menerima nilai `LOCKOUT` (selain `Sedang Proses`, `Selesai`).

**Mapping sequence state → machine_status:**
```cpp
String getMachineStatus() {
  switch (seq) {
    case OFF:
    case SPLASH:
    case PRECHECK:
      return "Mesin Siap";  // atau jangan kirim telemetri saat idle
    case OPEN:
    case IGNITION:
    case PROVING:
    case RUN:
      return "Sedang Proses";
    case LOCKOUT:
      return "LOCKOUT";  // ✅ baru
    case DONE:
      return "Selesai";
    default:
      return "Mesin Siap";
  }
}
```

Firmware boleh kirim `"LOCKOUT"` atau tetap `"Jeda"` (web menerima keduanya untuk backward compat baris historis). Tapi lebih konsisten pakai `"LOCKOUT"` agar sama dengan `session_control.status`.

---

### 5. Range `duration_minutes` — **30–240** (bukan 60–120)

**Status:** Database CHECK constraint sekarang `duration_minutes BETWEEN 30 AND 240`.

Firmware polling `session_control`:
```cpp
int dur = row["duration_minutes"];
if (dur < 30 || dur > 240) {
  // tolak atau clamp; web seharusnya sudah validasi ini
  return;
}
cfgDur = dur;
```

Web sudah validasi di UI (input 30–240 step 5). Firmware cukup baca nilai tanpa validasi ulang, kecuali untuk safety.

---

## Checklist Firmware (Arif)

- [ ] Hapus semua referensi `water_level` dari payload POST telemetri.
- [ ] Polling `session_control.status` → gunakan `Siap / Proses / LOCKOUT / SELESAI`.
- [ ] Tulis `status: "LOCKOUT"` saat flame out / ign fail (bukan `paused`).
- [ ] Tulis `material_type: "KAIN"` / `"KULIT"` (uppercase) di telemetri & heartbeat.
- [ ] Tulis `machine_status: "LOCKOUT"` saat sequence masuk state LOCKOUT.
- [ ] Validasi/clamp `duration_minutes` 30–240 (opsional, web sudah validasi).
- [ ] Uji POST telemetri dummy dari Serial/WiFi ke endpoint real, verifikasi tidak ada error `column "water_level" does not exist`.

---

## Contoh Payload Lengkap (POST `/rest/v1/telemetry`)

```json
{
  "session_id": "SESI-20261208-100030",
  "temp_actual": 98.4,
  "temp_pt100_1": 98.7,
  "temp_pt100_2": 98.1,
  "temp_target": 100.0,
  "process_progress": 67.5,
  "remaining_time_seconds": 1140,
  "machine_status": "Sedang Proses",
  "burner1_active": true,
  "burner2_active": true,
  "pid_output_percent": 72.3,
  "material_type": "KAIN",
  "duration_minutes": 180
}
```

**Header wajib:**
```
apikey: <NEXT_PUBLIC_SUPABASE_ANON_KEY>
Authorization: Bearer <NEXT_PUBLIC_SUPABASE_ANON_KEY>
Content-Type: application/json
Prefer: return=minimal
```

---

## Kontak

Migrasi sudah diterapkan ke database production `kvxqbuhzkluxeeyhvliy`. Kalau ada error saat POST telemetri, cek:
1. Response body dari Supabase (biasanya ada hint kolom mana yang salah).
2. Serial log ESP32 (cari substring `"error"` atau `"message"`).
3. Dashboard Supabase → Logs → PostgREST logs (filter HTTP 400/422).

Tanya Hilman jika ada yang tidak jelas tentang schema / kontrak.

— Kiro (8 Des 2026)

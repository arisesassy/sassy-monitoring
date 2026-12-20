"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Download, Expand, Minus, Plus, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

const source = "/images/skematik-sassy.webp";
const control =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-[#CED5C3] px-3 text-sm hover:bg-[#E4EAD9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536431] disabled:cursor-not-allowed disabled:opacity-40";

interface SchematicPin {
  signal: string;
  target: string;
  note?: string;
}

interface SchematicComponent {
  id: string;
  name: string;
  shortName: string;
  role: string;
  power: string;
  x: number;
  y: number;
  zoom: number;
  summary: string;
  pins: SchematicPin[];
  note?: string;
}

const components: SchematicComponent[] = [
  {
    id: "esp32-s3",
    name: "ESP32-S3 N16R8",
    shortName: "ESP32-S3",
    role: "Pengendali utama & Wi-Fi telemetri",
    power: "5V / 3V3 (dual USB-C)",
    x: 44,
    y: 54,
    zoom: 2.1,
    summary: "Membaca sensor, menjalankan sequence pengukusan serta PID, lalu mengirim telemetri langsung ke Supabase.",
    pins: [
      { signal: "GPIO 11 / 12 / 13", target: "Bus SPI bersama", note: "MOSI / SCK / MISO ke MAX31865 & TFT" },
      { signal: "GPIO 8 / 9", target: "I2C Expander", note: "SDA / SCL ke MCP23017 (0x20)" },
      { signal: "GPIO 1 / 2", target: "UART2 DFPlayer", note: "RX2 / TX2 (TX2 lewat resistor 1kΩ)" },
      { signal: "GPIO 4 / 5 / 6", target: "TB6600 Stepper", note: "PUL− / DIR− / ENA−" },
    ],
    note: "Gunakan port serial (USB/UART), bukan port charge-only, saat debug.",
  },
  {
    id: "power",
    name: "Catu Daya (24V → 12V / 5V)",
    shortName: "Catu Daya",
    role: "Distribusi tegangan & Common GND",
    power: "Adaptor 24VDC",
    x: 17,
    y: 40,
    zoom: 1.85,
    summary: "Menurunkan suplai 24V menjadi rel 12V dan 5V terpisah dengan terminal block dan ground bersama.",
    pins: [
      { signal: "24V Adaptor", target: "TB +24V & TB6600", note: "Suplai utama driver stepper" },
      { signal: "DC-DC 24V → 12V", target: "TB +12V", note: "Untuk ball valve & sensor api" },
      { signal: "DC-DC 12V → 5V", target: "TB +5V", note: "Untuk ESP32-S3, relay 5V, & DFPlayer" },
    ],
  },
  {
    id: "pt100",
    name: "2× PT100 + MAX31865",
    shortName: "Sensor Suhu",
    role: "Pembacaan suhu ruang & kontrol",
    power: "3V3 & GND (jumper 3-wire)",
    x: 63,
    y: 53,
    zoom: 2.1,
    summary: "Dua sensor RTD PT100 membaca suhu ruang pengukusan melalui konverter MAX31865 pada bus SPI bersama.",
    pins: [
      { signal: "CLK / SDO / SDI", target: "GPIO 12 / 13 / 11", note: "Bus SPI bersama kedua modul" },
      { signal: "CS 1 / CS 2", target: "GPIO 10 / 14", note: "Kontrol & monitor, idle HIGH" },
    ],
    note: "Wajib pakai 3V3 (VIN dibiarkan kosong) dengan konfigurasi jumper 3-wire.",
  },
  {
    id: "mcp23017",
    name: "MCP23017 Expander (0x20)",
    shortName: "IO Expander",
    role: "Ekspansi 16 pin I/O via I2C",
    power: "3V3 (RESET → 3V3, A0–A2 → GND)",
    x: 34.5,
    y: 63,
    zoom: 2.4,
    summary: "Menambah port input/output agar keypad, tombol panel, ball valve, dan ignition tidak membebani pin ESP32-S3.",
    pins: [
      { signal: "SDA / SCL", target: "GPIO 8 / 9", note: "I2C 50 kHz (pull-up 4,7kΩ bila NACK)" },
      { signal: "GPA0–GPA7", target: "Keypad 4×4", note: "Scan baris R1–R4 & kolom C1–C4" },
      { signal: "GPB0 / GPB1", target: "Relay Valve / Ignition", note: "Active-LOW" },
      { signal: "GPB2 / GPB3 / GPB4", target: "Tombol Panel", note: "START / STOP / RESET" },
    ],
  },
  {
    id: "keypad",
    name: "Keypad 4×4",
    shortName: "Keypad",
    role: "Input setpoint suhu & kendali lokal",
    power: "Dari GPA0–GPA7 MCP23017",
    x: 35,
    y: 81,
    zoom: 2.2,
    summary: "Operator mengetik target suhu lalu menekan A untuk mulai, B untuk stop, atau C untuk reset lockout.",
    pins: [
      { signal: "R1–R4 (Baris)", target: "GPA0–GPA3", note: "OUTPUT, scan LOW bergantian" },
      { signal: "C1–C4 (Kolom)", target: "GPA4–GPA7", note: "INPUT_PULLUP, tekan = LOW" },
    ],
    note: "Dilengkapi proteksi anti-ghost saat baru menyala (wajib ketik angka sebelum menekan A).",
  },
  {
    id: "buttons",
    name: "Tombol Panel KINOGAWA KG5",
    shortName: "Tombol Panel",
    role: "Kendali fisik START / STOP / RESET",
    power: "INPUT_PULLUP ke GND SPL",
    x: 82,
    y: 63,
    zoom: 2.0,
    summary: "Tiga tombol panel NO untuk memulai sequence, menghentikan darurat, dan reset dari status lockout.",
    pins: [
      { signal: "Hijau (START)", target: "GPB2", note: "Mulai / lanjut sequence" },
      { signal: "Merah (STOP)", target: "GPB3", note: "Hentikan / abort proses" },
      { signal: "Kuning (RESET)", target: "GPB4", note: "Reset dari kondisi LOCKOUT" },
    ],
  },
  {
    id: "stepper",
    name: "TB6600 + NEMA17 + Needle Valve",
    shortName: "Stepper Valve",
    role: "Pengaturan bukaan gas PID",
    power: "12–24V (driver) · 3V3 (sinyal opto)",
    x: 73,
    y: 23,
    zoom: 1.85,
    summary: "Motor stepper memutar needle valve secara presisi mengikuti keluaran kendali PID untuk menjaga suhu target.",
    pins: [
      { signal: "PUL+ / DIR+ / ENA+", target: "3V3", note: "Sisi positif opto, bukan 5V" },
      { signal: "PUL− / DIR− / ENA−", target: "GPIO 4 / 5 / 6", note: "ENA LOW = OFF, DIR LOW = menutup" },
    ],
    note: "Pada gambar tertulis TB6500. Unit aktual memakai driver TB6600 (1/16 microstep, 1,5 A).",
  },
  {
    id: "ball-valve",
    name: "Ball Valve DN15 + Relay 5V",
    shortName: "Ball Valve",
    role: "Katup buka-tutup aliran gas utama",
    power: "Relay 5V SPL · Beban PSU 12V",
    x: 80,
    y: 44,
    zoom: 2.1,
    summary: "Katup utama membuka aliran saat sequence masuk tahap pengapian dan menutup otomatis saat relay mati.",
    pins: [
      { signal: "IN1", target: "GPB0 (MCP23017)", note: "Active-LOW: LOW = ON = buka (±8 dtk)" },
      { signal: "COM / NO", target: "PSU 12V (+) → Valve (+)", note: "Relay OFF = auto-return menutup" },
    ],
  },
  {
    id: "flame",
    name: "2× Sensor Api IR",
    shortName: "Sensor Api",
    role: "Verifikasi nyala api pembakaran",
    power: "12V adaptor + GND bersama",
    x: 72,
    y: 78,
    zoom: 2.35,
    summary: "Memastikan api benar-benar menyala selama tahap proving dan memicu lockout bila api padam mendadak.",
    pins: [
      { signal: "NO (2 modul)", target: "GPIO 16 / 17", note: "INPUT_PULLUP, LOW = api terdeteksi" },
      { signal: "COM", target: "GND bersama", note: "Kontak kering ke ground" },
    ],
  },
  {
    id: "ignition",
    name: "Ignition + Relay 5V",
    shortName: "Ignition",
    role: "Pemantik api bertegangan tinggi",
    power: "Relay 5V SPL · Pemantik 1,5V terpisah",
    x: 61,
    y: 87,
    zoom: 2.1,
    summary: "Menghasilkan percikan pemantik singkat saat katup gas dibuka di awal sequence.",
    pins: [
      { signal: "IN1", target: "GPB1 (MCP23017)", note: "Active-LOW, pulsa maks 1000 ms" },
      { signal: "B16020117 HV", target: "Suplai 1,5V terpisah", note: "Minus pemantik tidak digabung ke GND SPL" },
    ],
    note: "Jalur tegangan tinggi dijaga terpisah ≥20 cm dari ESP32-S3, I2C, dan kabel sensor.",
  },
  {
    id: "tft",
    name: "LCD TFT 2.8\" ST7789",
    shortName: "Layar TFT",
    role: "Tampilan status lokal 240×320",
    power: "3V3 (VCC & LED rail 3V3)",
    x: 53,
    y: 73,
    zoom: 2.1,
    summary: "Menampilkan status sequence, suhu T1/T2, setpoint, bukaan keran, sensor api, dan mode PID tiap 2 detik.",
    pins: [
      { signal: "SCK / MOSI / MISO", target: "GPIO 12 / 11 / 13", note: "SPI shared dengan MAX31865" },
      { signal: "CS / DC / RST", target: "GPIO 15 / 38 / 39", note: "CS idle HIGH, clock 10 MHz" },
    ],
    note: "Varian PCB merah ST7789 non-touch wajib menggunakan rail 3V3.",
  },
  {
    id: "dfplayer",
    name: "DFPlayer Mini + Speaker",
    shortName: "DFPlayer",
    role: "Notifikasi audio proses",
    power: "5V SPL & GND bersama",
    x: 22,
    y: 61,
    zoom: 2.2,
    summary: "Memutar isyarat suara saat proses dimulai, masuk kondisi RUN, atau terjadi alarm lockout.",
    pins: [
      { signal: "RX", target: "TX2 (GPIO 2) + R 1kΩ", note: "Resistor seri 1kΩ wajib" },
      { signal: "TX", target: "RX2 (GPIO 1)", note: "Langsung ke ESP32-S3" },
      { signal: "SPK_1 / SPK_2", target: "Speaker", note: "Polaritas bebas" },
    ],
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getZoomTransform(item: SchematicComponent | null) {
  if (!item) return { scale: 1, dx: 0, dy: 0 };
  const s = item.zoom;
  const maxOffset = 50 * (1 - 1 / s);
  return {
    scale: s,
    dx: clamp(50 - item.x, -maxOffset, maxOffset),
    dy: clamp(50 - item.y, -maxOffset, maxOffset),
  };
}

export function DeviceSchematic() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [modalZoom, setModalZoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);

  const selectedIndex = selectedId ? components.findIndex((c) => c.id === selectedId) : -1;
  const activeItem = selectedIndex >= 0 ? components[selectedIndex] : components[0];
  const focusedItem = selectedIndex >= 0 ? components[selectedIndex] : null;
  const { scale, dx, dy } = getZoomTransform(focusedItem);

  const resetModal = () => {
    setModalZoom(1);
    viewport.current?.scrollTo({ left: 0, top: 0 });
  };

  return (
    <section id="schematic" aria-labelledby="schematic-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 md:pb-32 lg:px-12">
      <div className="border-t border-[#DCE0D4] pt-16">
        <h2 id="schematic-title" className="text-[clamp(2rem,3.5vw,3.5rem)] font-semibold leading-tight tracking-[-0.05em]">
          Skematik perangkat
        </h2>
        <p className="mt-4 max-w-[60ch] text-base leading-7 text-[#4F5949]">
          Klik titik nomor pada gambar untuk melihat modul dan koneksi pinnya.
        </p>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE0D4] bg-white">
            <div className="relative aspect-[2554/1664] w-full overflow-hidden bg-white">
              <div
                className="relative h-full w-full origin-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  transform: `scale(${scale}) translate3d(${dx.toFixed(3)}%, ${dy.toFixed(3)}%, 0)`,
                }}
              >
                <Image
                  src={source}
                  alt="Skematik rangkaian perangkat SASSY dengan 12 titik modul interaktif"
                  width={2554}
                  height={1664}
                  loading="lazy"
                  sizes="(min-width: 1024px) 1520px, 180vw"
                  className="block h-full w-full select-none object-contain"
                />

                {components.map((item, index) => {
                  const isSelected = selectedId === item.id;
                  const isHovered = hoveredId === item.id;

                  return (
                    <div
                      key={item.id}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        transform: `translate(-50%, -50%) scale(${(1 / scale).toFixed(4)})`,
                      }}
                      className={cn(
                        "absolute transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                        isSelected ? "z-30" : isHovered ? "z-20" : "z-10"
                      )}
                    >
                      <button
                        type="button"
                        aria-label={`Modul ${index + 1}: ${item.name}`}
                        aria-pressed={isSelected}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onMouseLeave={() => setHoveredId((cur) => (cur === item.id ? null : cur))}
                        onFocus={() => setHoveredId(item.id)}
                        onBlur={() => setHoveredId((cur) => (cur === item.id ? null : cur))}
                        onClick={() => setSelectedId((cur) => (cur === item.id ? null : item.id))}
                        className={cn(
                          "relative flex size-6 cursor-pointer items-center justify-center rounded-full border text-[11px] font-bold tabular-nums shadow-md transition-colors duration-200 after:absolute after:-inset-1.5 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536431] sm:size-8 sm:text-xs",
                          isSelected
                            ? "border-[#2B3024] bg-[#536431] text-[#F8F9F5] ring-4 ring-[#6E8143]/30"
                            : "border-[#536431] bg-[#FAFAF7]/95 text-[#2B3024] hover:bg-[#536431] hover:text-[#F8F9F5]"
                        )}
                      >
                        {index + 1}
                      </button>

                      {isHovered && !isSelected && (
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#2B3024] px-2.5 py-1 text-xs font-medium text-[#F8F9F5] shadow-lg sm:block"
                        >
                          {item.shortName}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="absolute right-2.5 bottom-2.5 z-30 flex items-center gap-1.5 sm:right-4 sm:bottom-4 sm:gap-2">
                {focusedItem && (
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Kembali ke tampilan penuh"
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#CED5C3] bg-[#F8F9F5]/95 text-[#536431] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#E4EAD9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536431] sm:size-10"
                  >
                    <RotateCcw aria-hidden="true" className="size-4" />
                  </button>
                )}

                <Dialog.Root onOpenChange={resetModal}>
                  <Dialog.Trigger asChild>
                    <button
                      type="button"
                      aria-label="Buka skematik perangkat dalam layar penuh"
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#CED5C3] bg-[#F8F9F5]/95 text-[#536431] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#E4EAD9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536431] sm:size-10"
                    >
                      <Expand aria-hidden="true" className="size-4" />
                    </button>
                  </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-50 bg-[#283222]/50" />
                  <Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-[#F8F9F5] text-[#283222]">
                    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE0D4] px-4 py-3 sm:px-6">
                      <div>
                        <Dialog.Title className="text-lg font-semibold">Skematik perangkat</Dialog.Title>
                        <Dialog.Description className="mt-1 text-xs text-[#4F5949]">
                          Perbesar dengan tombol, lalu geser area gambar. Detail mengikuti resolusi sumber.
                        </Dialog.Description>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className={control} aria-label="Perkecil skematik" disabled={modalZoom <= 1} onClick={() => setModalZoom((v) => Math.max(1, v - 0.25))}>
                          <Minus aria-hidden="true" className="size-4" />
                        </button>
                        <output aria-live="polite" className="min-w-12 text-center text-sm tabular-nums">{Math.round(modalZoom * 100)}%</output>
                        <button type="button" className={control} aria-label="Perbesar skematik" disabled={modalZoom >= 2} onClick={() => setModalZoom((v) => Math.min(2, v + 0.25))}>
                          <Plus aria-hidden="true" className="size-4" />
                        </button>
                        <button type="button" className={control} aria-label="Reset tampilan skematik" onClick={resetModal}>
                          <RotateCcw aria-hidden="true" className="size-4" />
                        </button>
                        <a href={source} download="skematik-sassy.webp" className={control} aria-label="Unduh skematik">
                          <Download aria-hidden="true" className="size-4" />
                        </a>
                        <Dialog.Close className={control} aria-label="Tutup skematik">
                          <X aria-hidden="true" className="size-5" />
                        </Dialog.Close>
                      </div>
                    </header>
                    <div ref={viewport} data-lenis-prevent tabIndex={0} aria-label="Area gambar skematik, dapat digulir" className="min-h-0 flex-1 overflow-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:outline-[#536431] sm:p-6">
                      <div style={{ width: `${modalZoom * 100}%` }}>
                        <Image src={source} alt="Detail skematik rangkaian perangkat SASSY" width={2554} height={1664} unoptimized className="h-auto w-full bg-white" />
                      </div>
                    </div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
              </div>
            </div>
          </div>

          <aside aria-label="Rincian modul skematik" className="min-w-0 rounded-2xl border border-[#DCE0D4] bg-[#FAFAF7] p-5 sm:p-6">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-semibold tabular-nums text-[#6E8143]">
                {(selectedIndex >= 0 ? selectedIndex : 0) + 1}
              </span>
              <h3 className="text-xl font-semibold tracking-tight text-[#2B3024]">{activeItem.name}</h3>
            </div>
            <p className="mt-1 text-sm text-[#4F5949]">{activeItem.role}</p>

            <p className="mt-4 text-sm leading-relaxed text-[#4F5949]">{activeItem.summary}</p>

            <p className="mt-3 text-xs text-[#4F5949]">
              <span className="font-semibold text-[#2B3024]">Catu daya:</span> {activeItem.power}
            </p>

              <dl className="mt-4 divide-y divide-[#DCE0D4] rounded-xl border border-[#DCE0D4] bg-white">
                {activeItem.pins.map((pin) => (
                  <div key={pin.signal} className="grid gap-1 px-3.5 py-2.5 text-xs sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:gap-3">
                    <dt className="font-mono font-semibold text-[#536431]">{pin.signal}</dt>
                    <dd className="text-[#2B3024]">
                      <span className="font-medium">{pin.target}</span>
                      {pin.note && <span className="block text-[#4F5949]">{pin.note}</span>}
                    </dd>
                  </div>
                ))}
              </dl>

              {activeItem.note && (
                <p className="mt-3 rounded-lg bg-[#EEF1E9] px-3 py-2 text-xs leading-relaxed text-[#4F5949]">
                  {activeItem.note}
                </p>
              )}
          </aside>
        </div>
      </div>
    </section>
  );
}

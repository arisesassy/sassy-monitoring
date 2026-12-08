import TeamLanyardRail, { type LanyardMember } from "@/components/ui/team-lanyard-rail";

// Foto menyusul: kosongkan `image` dan kartu memakai inisial nama.
const team: LanyardMember[] = [
  {
    id: "eja",
    name: "Fachryreza Andaris Albar",
    role: "Project Leader",
    team: "ARISE",
    tone: 1,
    bio: "Mengatur arah proyek, pembagian tugas tim, dan jadwal uji alat.",
    tags: ["Koordinasi", "Perencanaan", "Sistem"],
    image: "/images/eja.webp"
  },
  {
    id: "arif",
    name: "Muhamad Arif Darmawan",
    role: "IoT Engineer",
    team: "ARISE · Hardware",
    tone: 2,
    bio: "Merangkai sensor suhu dan level air serta pengiriman data ESP32-S3.",
    tags: ["ESP32-S3", "Sensor", "Firmware"],
    // Foto menyusul: kartu memakai inisial sampai /images/arif.webp tersedia.
  },
  {
    id: "hilman",
    name: "Hilman Rabbani Dwinarno",
    role: "Fullstack Developer",
    team: "ARISE · Software",
    tone: 3,
    bio: "Membangun dashboard web, basis data Supabase, dan layanan PID.",
    tags: ["Next.js", "Supabase", "FastAPI"],
    image: "/images/hilman.webp"
  },
  {
    id: "faza",
    name: "Muhammad Faza Munsya'ari",
    role: "3D Designer",
    team: "ARISE · Desain 3D",
    tone: 4,
    bio: "Memodelkan bentuk perangkat 3D dan tampilan visual interaktifnya.",
    tags: ["Blender", "CAD", "Visualisasi"],
    image: "/images/faza.webp"
  },
  {
    id: "dinda",
    name: "Dinda Kahrnita",
    role: "Secretary / Accountant",
    team: "ARISE · Operasional",
    tone: 5,
    bio: "Mengelola catatan rapat, dokumen proyek, dan anggaran komponen.",
    tags: ["Keuangan", "Dokumentasi", "RAB"],
    // Foto menyusul: kartu memakai inisial sampai /images/dinda.webp tersedia.
  },
  {
    id: "zahra",
    name: "Zahra Ridha",
    role: "UI/UX Designer",
    team: "ARISE · Desain",
    tone: 4,
    bio: "Merancang antarmuka dashboard agar data proses mudah dipantau.",
    tags: ["Interface", "Prototyping", "Figma"],
    image: "/images/zahra.webp"
  },
  {
    id: "nailah",
    name: "Nailah Syarifah Sagala",
    role: "Administration",
    team: "ARISE · Operasional",
    tone: 5,
    bio: "Menata persuratan, pengarsipan berkas, dan administrasi tim.",
    tags: ["Administrasi", "Arsip", "Operasional"],
    image: "/images/nailah.webp"
  },
];

export function TeamSection() {
  return (
    <section
      id="tim"
      aria-labelledby="tim-title"
      className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 md:pb-32 lg:px-12"
    >
      <div className="border-t border-[#DCE0D4] pt-16 md:pt-24">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#536431] uppercase">Tim ARISE</p>
        <h2
          id="tim-title"
          className="mt-6 max-w-[720px] text-[clamp(2.25rem,4.3vw,4.5rem)] font-semibold leading-[1.08] tracking-[-0.05em]"
        >
          Orang-orang di balik <span className="text-[#6E8143]">SASSY.</span>
        </h2>

        <div className="team-lanyard mt-12 overflow-hidden rounded-2xl border border-[#DCE0D4]">
          <TeamLanyardRail
            items={team}
            caption="Tarik atau klik kartu untuk melihat peran tiap anggota."
          />
        </div>
      </div>
    </section>
  );
}

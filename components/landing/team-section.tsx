import TeamLanyardRail, {
  type LanyardMember,
} from "@/components/ui/team-lanyard-rail";

// Foto menyusul: kosongkan `image` dan kartu memakai inisial nama.
const team: LanyardMember[] = [
  {
    id: "eja",
    name: "Fachryreza Andaris Albar",
    role: "Project Manager",
    team: "ARISE",
    tone: 1,
    bio: "Mengatur arah proyek, pembagian tugas tim, dan jadwal uji alat.",
    tags: ["Koordinasi", "Perencanaan", "Sistem"],
    links: [{ label: "@ryzarisbar", href: "https://www.instagram.com/ryzarisbar/" }],
    image: "/images/eja.webp",
  },
  {
    id: "arif",
    name: "Muhamad Arif Darmawan",
    role: "IoT and Hardware Developer",
    team: "ARISE · Hardware",
    tone: 2,
    bio: "Merangkai sensor suhu dan sensor api, panel kontrol, serta pengiriman telemetri ESP32-S3.",
    tags: ["ESP32-S3", "Sensor", "Firmware"],
    links: [{ label: "@rif.drm", href: "https://www.instagram.com/rif.drm/" }],
    image: "/images/arif.webp",
  },
  {
    id: "hilman",
    name: "Hilman Rabbani Dwinarno",
    role: "IoT and Software Developer",
    team: "ARISE · Software",
    tone: 3,
    bio: "Membangun dashboard web, basis data Supabase, dan layanan optimasi PID.",
    tags: ["Next.js", "Supabase", "FastAPI"],
    links: [{ label: "@manhillih", href: "https://www.instagram.com/manhillih/" }],
    image: "/images/hilman.webp",
  },
  {
    id: "faza",
    name: "Muhammad Faza Munsya'ari",
    role: "Mechanical and Product Designer",
    team: "ARISE · Desain 3D",
    tone: 4,
    bio: "Merancang bentuk fisik perangkat dan memodelkan tampilannya dalam 3D.",
    tags: ["Blender", "CAD", "Visualisasi"],
    links: [{ label: "@fazaamnsya", href: "https://www.instagram.com/fazaamnsya/" }],
    image: "/images/faza.webp",
  },
  {
    id: "dinda",
    name: "Dinda Kahrnita",
    role: "Finance Controller",
    team: "ARISE · Operasional",
    tone: 5,
    bio: "Mengelola pencatatan keuangan, anggaran komponen, dan laporan biaya proyek.",
    tags: ["Keuangan", "Anggaran", "Laporan"],
    links: [{ label: "@dindaakahr", href: "https://www.instagram.com/dindaakahr/" }],
    image: "/images/dinda.webp",
  },
  {
    id: "zahra",
    name: "Zahra Ridha",
    role: "Research and Developer",
    team: "ARISE · Riset",
    tone: 4,
    bio: "Melakukan riset kebutuhan pengguna dan mengembangkan fitur antarmuka.",
    tags: ["Riset", "Pengembangan", "Prototyping"],
    links: [{ label: "@zridhaf", href: "https://www.instagram.com/zridhaf/" }],
    image: "/images/zahra.webp",
  },
  {
    id: "nailah",
    name: "Nailah Syarifah Sagala",
    role: "Creative and Administration",
    team: "ARISE · Operasional",
    tone: 5,
    bio: "Menangani konten kreatif tim serta persuratan, pengarsipan, dan administrasi.",
    tags: ["Kreatif", "Administrasi", "Dokumentasi"],
    links: [{ label: "@nailahsagala", href: "https://www.instagram.com/nailahsagala/" }],
    image: "/images/nailah.webp",
  },
];

export function TeamSection() {
  return (
    <section
      id="team"
      aria-labelledby="team-title"
      className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 md:pb-32 lg:px-12"
    >
      <div className="border-t border-[#DCE0D4] pt-16 md:pt-24">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#536431] uppercase">
          Tim ARISE
        </p>
        <h2
          id="team-title"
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

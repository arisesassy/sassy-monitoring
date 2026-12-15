import Image from "next/image";

const subsystems = [
  {
    name: "Sensor suhu",
    spec: "2× PT100 3-wire, dibaca MAX31865 pada bus SPI.",
    image: { src: "/images/pt100.webp", alt: "Probe sensor suhu PT100 dengan tiga kabel keluaran" },
  },
  {
    name: "Pengendali",
    spec: "ESP32-S3 N16R8 mengirim telemetri ke Supabase.",
    image: { src: "/images/ESP32-S3.webp", alt: "Modul pengendali ESP32-S3 dengan port USB-C" },
  },
  {
    name: "Aktuator gas",
    spec: "NEMA17 memutar needle valve lewat driver TB6600 dan PID.",
    image: { src: "/images/NEMA17.webp", alt: "Motor stepper NEMA17 yang memutar needle valve" },
  },
  {
    name: "Keselamatan",
    spec: "Ball valve DN15, relay ignition, 2 sensor api IR.",
    image: { src: "/images/motorized-ball-valve.webp", alt: "Motorized ball valve DN15 dengan aktuator biru" },
  },
];

export function KeyComponents() {
  return (
    <section id="components" aria-labelledby="components-title" className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-8 md:pb-28 lg:px-12">
      <div className="border-t border-[#DCE0D4] pt-16 md:pt-20">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end md:gap-12">
          <h2 id="components-title" className="max-w-[22ch] text-[clamp(2.25rem,4.3vw,4.5rem)] font-semibold leading-[1.08] tracking-[-0.05em]">
            Empat bagian yang menjalankan <span className="text-[#617438]">pengukusan.</span>
          </h2>
          <div className="max-w-[42ch] md:justify-self-end">
            <p className="text-base leading-relaxed text-[#4F5949]">
              Dari pembacaan suhu sampai pembukaan katup gas, tiap bagian bekerja dalam satu alur kendali.
            </p>
            <p className="mt-4 text-sm text-[#617438]">Dua sensor suhu, dua sensor api, satu katup DN15.</p>
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-2 items-stretch gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-12 md:mt-20 lg:grid-cols-4">
          {subsystems.map((item) => (
            <li
              key={item.name}
              className="group relative flex h-full flex-col transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#DCE0D4] bg-white transition-colors duration-300 group-hover:border-[#82916C]">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 44vw"
                  className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none sm:p-5"
                />
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.03em] sm:mt-6 sm:text-xl">{item.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4F5949] sm:mt-2 sm:text-sm">{item.spec}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

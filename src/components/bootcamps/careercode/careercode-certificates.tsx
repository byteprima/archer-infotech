/**
 * "The certificates you earn" block on the CareerCode page: a sample of the
 * Foundational Track certificate and of the Specialisation Track
 * certificate, drawn in HTML + SVG (no image files, sharp at any size).
 *
 * Each certificate is a CSS size container, so every measurement inside is
 * in `cqw` (1% of the certificate's width) and the whole design scales as
 * one piece, like a photograph. Both are marked "Sample" and use "Your
 * name" rather than a real student's name.
 */

const NAVY = "#0E2440";
const GOLD = "#C8912B";
const SERIF = 'Georgia, "Times New Roman", Times, serif';

/* ───────────── Shared ornaments ───────────── */

/** Fine wave lines, like the security print on a banknote. */
function Guilloche({ color, opacity }: { color: string; opacity: number }) {
  const paths = Array.from({ length: 14 }, (_, i) => {
    const y = 20 + i * 4.2;
    const a = 6 + (i % 4) * 1.6;
    let d = `M0 ${y}`;
    for (let x = 0; x <= 400; x += 10) {
      d += ` Q ${x + 5} ${y + (x % 20 === 0 ? a : -a)} ${x + 10} ${y}`;
    }
    return d;
  });
  return (
    <svg aria-hidden="true" viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ opacity }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth="0.35" />
      ))}
    </svg>
  );
}

/** Rosette seal with ribbon tails and text around the edge. */
function Seal({ id, ring, fill, text, label }: { id: string; ring: string; fill: string; text: string; label: string }) {
  const points = Array.from({ length: 48 }, (_, i) => {
    const r = i % 2 ? 44 : 49;
    const a = (i / 48) * Math.PI * 2;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(" ");
  return (
    <svg aria-hidden="true" viewBox="0 0 100 130" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-foil`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6D98A" />
          <stop offset="0.45" stopColor={ring} />
          <stop offset="1" stopColor="#8A5A12" />
        </linearGradient>
        <path id={`${id}-arc`} d="M50,50 m-31,0 a31,31 0 1,1 62,0 a31,31 0 1,1 -62,0" />
      </defs>
      <path d="M34 82 L24 128 L36 120 L44 130 L50 88 Z" fill={`url(#${id}-foil)`} opacity="0.9" />
      <path d="M66 82 L76 128 L64 120 L56 130 L50 88 Z" fill={`url(#${id}-foil)`} opacity="0.9" />
      <polygon points={points} fill={`url(#${id}-foil)`} />
      <circle cx="50" cy="50" r="40" fill={fill} stroke={`url(#${id}-foil)`} strokeWidth="1.5" />
      <circle cx="50" cy="50" r="24" fill="none" stroke={ring} strokeWidth="0.6" />
      <text fontSize="7.2" fontWeight="700" letterSpacing="2.4" fill={ring} fontFamily="Inter, sans-serif">
        <textPath href={`#${id}-arc`} startOffset="0">
          {text}
        </textPath>
      </text>
      <text x="50" y="47" textAnchor="middle" fontSize="7" fontWeight="800" fill={ring} fontFamily="Inter, sans-serif">
        {label}
      </text>
      <path d="M50 52 l2.4 4.9 5.4 .8 -3.9 3.8 .9 5.4 -4.8 -2.5 -4.8 2.5 .9 -5.4 -3.9 -3.8 5.4 -.8z" fill={ring} />
    </svg>
  );
}

function Corner({ color, className }: { color: string; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={`absolute h-[6cqw] w-[6cqw] ${className}`}>
      <path d="M2 38 V8 Q2 2 8 2 H38" fill="none" stroke={color} strokeWidth="1.6" />
      <path d="M7 38 V12 Q7 7 12 7 H38" fill="none" stroke={color} strokeWidth="0.7" />
      <circle cx="8" cy="8" r="2.2" fill={color} />
    </svg>
  );
}

/* ───────────── Foundational Track certificate (ivory) ───────────── */

function FoundationCertificate() {
  return (
    <div
      className="relative aspect-[1.414/1] w-full overflow-hidden [container-type:inline-size]"
      style={{ background: "radial-gradient(120% 90% at 50% 40%, #FFFEF9 0%, #FBF5E6 100%)" }}
    >
      {/* Frame */}
      <div className="absolute inset-[1.6cqw]" style={{ border: `0.9cqw solid ${NAVY}` }} />
      <div className="absolute inset-[3.1cqw]" style={{ border: `0.18cqw solid ${GOLD}` }} />
      <div className="absolute inset-[3.6cqw]" style={{ border: `0.08cqw solid ${GOLD}` }} />
      <Corner color={GOLD} className="left-[3.9cqw] top-[3.9cqw]" />
      <Corner color={GOLD} className="right-[3.9cqw] top-[3.9cqw] rotate-90" />
      <Corner color={GOLD} className="bottom-[3.9cqw] right-[3.9cqw] rotate-180" />
      <Corner color={GOLD} className="bottom-[3.9cqw] left-[3.9cqw] -rotate-90" />
      <div className="absolute inset-x-[4cqw] top-[30%] h-[42%]">
        <Guilloche color={GOLD} opacity={0.16} />
      </div>

      <div className="relative flex h-full flex-col items-center px-[10cqw] pt-[6.6cqw] text-center" style={{ color: NAVY }}>
        <div className="flex items-center gap-[1.2cqw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt="" className="h-[5cqw] w-[5cqw]" />
          <div className="text-left leading-none">
            <p className="text-[2.2cqw] font-extrabold tracking-[0.12em]">ARCHER INFOTECH</p>
            <p className="mt-[0.5cqw] text-[1.05cqw] tracking-[0.3em] text-slate-500">PUNE, SINCE 2009</p>
          </div>
        </div>

        <p className="mt-[4cqw] text-[5.2cqw] leading-none" style={{ fontFamily: SERIF }}>
          Certificate of Completion
        </p>
        <p className="mt-[1.3cqw] text-[1.35cqw] font-bold tracking-[0.34em]" style={{ color: GOLD }}>
          CAREERCODE FOUNDATIONAL TRACK
        </p>

        <p className="mt-[3.8cqw] text-[1.4cqw] italic text-slate-600" style={{ fontFamily: SERIF }}>
          This is to certify that
        </p>
        <p className="mt-[0.6cqw] border-b px-[4cqw] pb-[0.4cqw] text-[4.6cqw] italic leading-tight" style={{ fontFamily: SERIF, borderColor: GOLD }}>
          Your Name
        </p>
        <p className="mt-[1.6cqw] max-w-[62cqw] text-[1.45cqw] leading-[1.6] text-slate-700">
          has successfully completed the three-month course
        </p>
        <p className="mt-[0.4cqw] text-[2.1cqw] font-bold leading-tight">Programming Foundations: C, C++, Data Structures &amp; Algorithms</p>
        <p className="mt-[0.8cqw] text-[1.3cqw] text-slate-600">
          meeting the attendance, assignment, assessment and capstone project requirements
        </p>

        <div className="mt-auto mb-[6.4cqw] grid w-full grid-cols-3 items-end">
          <div className="text-left">
            <p className="text-[2.4cqw] italic leading-none" style={{ fontFamily: SERIF }}>Yogesh Patil</p>
            <div className="mt-[0.5cqw] w-[20cqw] border-t" style={{ borderColor: NAVY }} />
            <p className="mt-[0.5cqw] text-[1.1cqw] font-semibold">Founder and Director</p>
          </div>
          <div className="mx-auto -mb-[2.5cqw] h-[13cqw] w-[10cqw]">
            <Seal id="seal-ft" ring="#B07A1E" fill="#FFF8E6" text="CAREERCODE • ARCHER INFOTECH •" label="FOUNDATION" />
          </div>
          <div className="text-right text-[1.1cqw] leading-[1.7] text-slate-600">
            <p>
              Certificate no. <span className="font-semibold" style={{ color: NAVY }}>CCF-PF-0000</span>
            </p>
            <p>
              Capstone: <span className="font-semibold" style={{ color: NAVY }}>Library Management System</span>
            </p>
            <p>
              Issued: <span className="font-semibold" style={{ color: NAVY }}>Date of completion</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Specialisation Track certificate (navy and gold) ───────────── */

const FOIL = {
  backgroundImage: "linear-gradient(100deg, #A8711A 0%, #F7DC8E 28%, #D9A441 50%, #FFF0B8 66%, #B9831F 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
} as const;

function SpecialisationCertificate() {
  return (
    <div
      className="relative aspect-[1.414/1] w-full overflow-hidden text-white [container-type:inline-size]"
      style={{
        background:
          "radial-gradient(90% 70% at 85% 0%, rgba(110,160,230,.35), transparent 60%), radial-gradient(80% 70% at 0% 100%, rgba(200,145,43,.18), transparent 60%), linear-gradient(160deg, #0B1E37 0%, #13304F 55%, #0B1E37 100%)",
      }}
    >
      {/* Sheen */}
      <div
        aria-hidden="true"
        className="absolute -inset-y-[10%] left-[38%] w-[22%] -rotate-[18deg]"
        style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,.07), transparent)" }}
      />
      <Guilloche color="#D9A441" opacity={0.13} />
      {/* Frame */}
      <div className="absolute inset-[2.2cqw] rounded-[0.6cqw]" style={{ border: "0.25cqw solid #D9A441" }} />
      <div className="absolute inset-[3cqw] rounded-[0.4cqw]" style={{ border: "0.08cqw solid rgba(217,164,65,.7)" }} />
      <Corner color="#E6B65A" className="left-[3.4cqw] top-[3.4cqw]" />
      <Corner color="#E6B65A" className="right-[3.4cqw] top-[3.4cqw] rotate-90" />
      <Corner color="#E6B65A" className="bottom-[3.4cqw] right-[3.4cqw] rotate-180" />
      <Corner color="#E6B65A" className="bottom-[3.4cqw] left-[3.4cqw] -rotate-90" />

      {/* Gold side band with the level */}
      <div
        className="absolute bottom-[3cqw] right-[9cqw] top-[3cqw] flex w-[11cqw] flex-col items-center pt-[4cqw]"
        style={{
          background: "linear-gradient(180deg, #F2CF79 0%, #C8912B 60%, #9C6A16 100%)",
          boxShadow: "inset 0 0 0 0.15cqw rgba(255,255,255,.35), 0 1cqw 3cqw rgba(0,0,0,.35)",
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 94%, 0 100%)",
        }}
      >
        <p className="text-[1cqw] font-bold tracking-[0.25em]" style={{ color: NAVY }}>LEVEL</p>
        <p className="mt-[0.4cqw] text-[5.4cqw] font-extrabold leading-none" style={{ color: NAVY, fontFamily: SERIF }}>2</p>
        <p className="mt-[0.3cqw] text-[1cqw] font-semibold" style={{ color: NAVY }}>of 4</p>
        <div className="mt-[1.4cqw] h-[0.12cqw] w-[6cqw]" style={{ background: NAVY, opacity: 0.4 }} />
        <p className="mt-[1.2cqw] px-[1cqw] text-center text-[1.05cqw] font-semibold leading-snug" style={{ color: NAVY }}>
          Sem 3–4 block completed
        </p>
        <div className="mt-auto mb-[5cqw] h-[11cqw] w-[8.4cqw]">
          <Seal id="seal-st" ring="#F6D98A" fill="#0E2440" text="SPECIALISATION • CAREERCODE •" label="CERTIFIED" />
        </div>
      </div>

      <div className="relative flex h-full flex-col pl-[8cqw] pr-[24cqw] pt-[6cqw]">
        <div className="flex items-center gap-[1.2cqw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt="" className="h-[4.6cqw] w-[4.6cqw] rounded-full bg-white/95 p-[0.3cqw]" />
          <div className="leading-none">
            <p className="text-[1.9cqw] font-extrabold tracking-[0.14em]">ARCHER INFOTECH</p>
            <p className="mt-[0.5cqw] text-[1cqw] tracking-[0.3em] text-white/60">CAREERCODE BOOTCAMP</p>
          </div>
        </div>

        <p className="mt-[3.4cqw] text-[5.6cqw] font-bold leading-[0.95]" style={{ ...FOIL, fontFamily: SERIF }}>
          Certificate of
          <br />
          Specialisation
        </p>
        <p className="mt-[2.4cqw] text-[1.35cqw] text-white/70">Awarded to</p>
        <p className="mt-[0.3cqw] text-[4.2cqw] italic leading-tight" style={{ fontFamily: SERIF }}>
          Your Name
        </p>
        <div className="mt-[0.6cqw] h-[0.14cqw] w-[38cqw]" style={{ background: "linear-gradient(90deg, #D9A441, transparent)" }} />
        <p className="mt-[1.6cqw] max-w-[52cqw] text-[1.4cqw] leading-[1.6] text-white/80">
          for completing the Sem 3–4 level of the
        </p>
        <p className="text-[2.5cqw] font-bold leading-tight" style={FOIL}>
          Full Stack Developer Track
        </p>
        <div className="mt-[1.4cqw] flex flex-wrap gap-[0.8cqw]">
          {["React.js", "FastAPI", "Node.js", "Mentor-reviewed project"].map((t) => (
            <span key={t} className="rounded-full border px-[1.2cqw] py-[0.35cqw] text-[1.05cqw] text-white/85" style={{ borderColor: "rgba(217,164,65,.55)" }}>
              {t}
            </span>
          ))}
        </div>

        <div className="mt-auto mb-[6cqw] flex items-end gap-[6cqw]">
          <div>
            <p className="text-[2.2cqw] italic leading-none" style={{ fontFamily: SERIF }}>Yogesh Patil</p>
            <div className="mt-[0.5cqw] w-[17cqw] border-t border-[#D9A441]/70" />
            <p className="mt-[0.5cqw] text-[1.05cqw] font-semibold text-white/75">Founder and Director</p>
          </div>
          <div className="text-[1.05cqw] leading-[1.7] text-white/60">
            <p>
              Certificate no. <span className="font-semibold text-white">CCS-FS2-0000</span>
            </p>
            <p>
              Issued: <span className="font-semibold text-white">Date of completion</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Section ───────────── */

function Photo({ children, tilt }: { children: React.ReactNode; tilt: string }) {
  return (
    <div className={`relative transition-transform duration-300 motion-reduce:transition-none ${tilt} lg:hover:rotate-0`}>
      <div className="overflow-hidden rounded-[6px] shadow-[0_2px_4px_rgba(14,36,64,0.12),0_30px_60px_-24px_rgba(14,36,64,0.55)] ring-1 ring-black/5">
        {children}
      </div>
      <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur">
        Sample
      </span>
    </div>
  );
}

export function CareerCodeCertificates() {
  return (
    <section id="certificates" aria-labelledby="certificates-heading" className="scroll-mt-24 overflow-hidden bg-[#F5F8FC] py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl">
          <h2 id="certificates-heading" className="text-3xl font-bold tracking-[-0.025em] text-balance text-[#0E2440] md:text-[2.4rem] md:leading-[1.1]">
            The certificates you earn
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            A certificate for each foundation course you complete, and one for every level of your
            specialisation track. Each carries a certificate number and the project you built.
          </p>
        </div>

        <div className="mt-12 grid gap-12 xl:grid-cols-2 xl:gap-10">
          <figure>
            <div role="img" aria-label="Sample Foundational Track certificate of completion for Programming Foundations, issued by Archer Infotech">
              <Photo tilt="lg:-rotate-1">
                <FoundationCertificate />
              </Photo>
            </div>
            <figcaption className="mt-6">
              <p className="text-lg font-bold text-[#0E2440]">Foundational Track certificate</p>
              <p className="mt-1 text-[15px] leading-6 text-slate-600">
                For each three-month foundation course. You earn it with at least 80% attendance, the
                assignments and assessments completed, and your capstone project submitted and demonstrated.
              </p>
            </figcaption>
          </figure>
          <figure>
            <div role="img" aria-label="Sample Specialisation Track certificate, level 2 of 4, for the Full Stack Developer track, issued by Archer Infotech">
              <Photo tilt="lg:rotate-1">
                <SpecialisationCertificate />
              </Photo>
            </div>
            <figcaption className="mt-6">
              <p className="text-lg font-bold text-[#0E2440]">Specialisation Track certificate</p>
              <p className="mt-1 text-[15px] leading-6 text-slate-600">
                For each completed level of your track, from Sem 1–2 to internship preparation. It names
                your track, the level and the technologies you learnt, and needs a mentor-reviewed project.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

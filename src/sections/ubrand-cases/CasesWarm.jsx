// Warm U-Brand look (burgundy + beige, Montserrat), matching Tania's U-Brand pages.
import { useEffect, useState } from 'react';
import { CASES_SPOTS, CASES_DAYS, CASES_DEADLINE, CASES_DEADLINE_LABEL, isCasesOpen } from '../../config/ubrandCases';
import { TANIA_PHOTO, OLEXANDR_PHOTO } from '../../config/ubrand';

export const font = "'Montserrat', sans-serif";
export const burgundy = '#800020';
export const blue = '#175ae8';
// Brand blend: Craft Lions blue -> Tania's burgundy
export const blend = 'linear-gradient(135deg, #175ae8 0%, #5a2a8a 45%, #800020 100%)';
const ink = '#1a1a1a';
const muted = '#555555';

const HF = 'https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/';
const IMG = {
  studio: HF + 'hf_20261212_063655_11dccce3-0beb-4e48-bb4a-322d85097e03.png',
  plan: HF + 'hf_20261212_063657_77385d29-09d2-4601-8213-27869deadd32.png',
  camera: HF + 'hf_20261212_063659_feabc8c4-41b6-4d1f-9c3c-3211625fe900.png',
};

// Vercel image optimizer (remotePatterns in vercel.json), falls back to the original file.
function Pic({ src, alt, className, w = 800 }) {
  const opt = (width) => `/_vercel/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
  return (
    <img
      src={opt(w)}
      srcSet={`${opt(480)} 480w, ${opt(800)} 800w, ${opt(1200)} 1200w`}
      sizes="(min-width: 768px) 33vw, 92vw"
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.removeAttribute('srcset');
        e.currentTarget.src = src;
      }}
    />
  );
}

export function WarmBackground() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute rounded-full"
        style={{ width: 640, height: 640, right: '-18%', top: '-10%', filter: 'blur(80px)', background: 'radial-gradient(circle, rgba(23,90,232,0.14), transparent 70%)' }}
      />
      <div
        className="absolute rounded-full"
        style={{ width: 760, height: 760, left: '50%', bottom: '-25%', transform: 'translateX(-50%)', filter: 'blur(80px)', background: 'radial-gradient(circle, rgba(128,0,32,0.12), transparent 70%)' }}
      />
    </div>
  );
}

function Badge({ children }) {
  return (
    <span
      className="inline-block text-white text-[0.68rem] font-semibold uppercase tracking-[0.2em] px-5 py-2 rounded-full"
      style={{ background: blend, boxShadow: '0 6px 20px rgba(90,42,138,.25)', fontFamily: font }}
    >
      {children}
    </span>
  );
}

function H2({ children }) {
  return (
    <h2 className="text-[1.7rem] sm:text-[2.2rem] font-semibold tracking-[-0.02em] leading-[1.15] text-center mb-8" style={{ color: ink, fontFamily: font }}>
      {children}
    </h2>
  );
}

function ApplyButton({ label = 'Apply for a spot' }) {
  const go = () => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <button
      type="button"
      onClick={go}
      className="inline-flex items-center justify-center gap-2 h-[56px] px-10 rounded-full text-white text-[0.98rem] font-semibold transition-all hover:translate-y-[-1px] active:scale-[0.98]"
      style={{ fontFamily: font, background: blend, boxShadow: '0 14px 34px rgba(90,42,138,0.30)' }}
    >
      {label}
      <iconify-icon icon="solar:arrow-down-linear" width="18" height="18" />
    </button>
  );
}

function useCountdown() {
  const end = new Date(CASES_DEADLINE).getTime();
  const [left, setLeft] = useState(Math.max(0, end - Date.now()));
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, end - Date.now())), 1000);
    return () => clearInterval(t);
  }, [end]);
  const s = Math.floor(left / 1000);
  return [
    [Math.floor(s / 86400), 'days'],
    [Math.floor((s % 86400) / 3600), 'hrs'],
    [Math.floor((s % 3600) / 60), 'min'],
  ];
}

function Countdown() {
  const cells = useCountdown();
  return (
    <div className="flex items-center justify-center gap-2">
      {cells.map(([v, l]) => (
        <div key={l} className="w-[64px] py-2 rounded-2xl bg-white/70 border border-[#e6e0da] text-center">
          <div className="text-[1.35rem] font-semibold tabular-nums" style={{ color: ink, fontFamily: font }}>{String(v).padStart(2, '0')}</div>
          <div className="text-[0.6rem] uppercase tracking-[0.18em]" style={{ color: muted, fontFamily: font }}>{l}</div>
        </div>
      ))}
    </div>
  );
}

// 1. Hero
export function WarmHero() {
  const open = isCasesOpen();
  return (
    <section className="px-5 pt-6 pb-10">
      <div className="max-w-[1080px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/logo/mark-on-light.png" alt="Craft Lions" className="w-8 h-8 object-contain" />
          <span className="text-[14px] font-semibold tracking-[0.02em]" style={{ color: ink, fontFamily: font }}>
            CRAFT <span style={{ color: blue }}>LIONS</span>
          </span>
        </div>
        <span className="text-[13px] font-semibold tracking-[-0.01em]" style={{ color: burgundy, fontFamily: font }}>U&#8209;Brand</span>
      </div>

      <div className="max-w-[640px] mx-auto text-center pt-10">
        <Badge>{open ? 'Only for women at the event' : 'Applications are closed'}</Badge>
        <h1 className="mt-6 font-semibold tracking-[-0.03em] leading-[1.05]" style={{ color: ink, fontFamily: font }}>
          <span className="block text-[2.7rem] sm:text-[3.8rem]">{CASES_SPOTS} free spots</span>
          <span
            className="block text-[1.5rem] sm:text-[2rem] mt-2 font-medium"
            style={{ background: blend, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}
          >
            {CASES_DAYS} days to build your brand
          </span>
        </h1>
        <p className="mt-5 text-[1.02rem] leading-[1.6] max-w-[30rem] mx-auto" style={{ color: muted, fontFamily: font }}>
          We work on your personal brand and marketing together with you. Free, in exchange for honest feedback.
        </p>

        <div className="mt-7 flex items-center justify-center gap-3">
          <div className="flex -space-x-3">
            <img src={TANIA_PHOTO} alt="Tania Lav" className="w-12 h-12 rounded-full object-cover border-2 border-white" />
            <img src={OLEXANDR_PHOTO} alt="Olexandr" className="w-12 h-12 rounded-full object-cover border-2 border-white" />
          </div>
          <p className="text-[0.85rem] text-left leading-[1.35]" style={{ color: ink, fontFamily: font }}>
            With Tania Lav & Olexandr
            <span className="block text-[0.78rem]" style={{ color: muted }}>Co-founders of Craft Lions</span>
          </p>
        </div>

        {open && (
          <div className="mt-8 flex flex-col items-center gap-4">
            <ApplyButton />
            <p className="text-[0.8rem]" style={{ color: muted, fontFamily: font }}>Applications close {CASES_DEADLINE_LABEL}</p>
            <Countdown />
          </div>
        )}
      </div>

      <div className="max-w-[880px] mx-auto mt-10">
        <Pic src={IMG.studio} alt="A cozy corner set up for filming content" w={1200} className="w-full aspect-[16/10] object-cover rounded-[28px] shadow-[0_30px_60px_rgba(90,0,22,0.15)]" />
      </div>
    </section>
  );
}

// 2. What you get
const gets = [
  { img: IMG.plan, title: 'A clear strategy', text: 'Who you speak to, what you post, and a plan you can keep running on your own.' },
  { img: IMG.studio, title: 'A fast launch', text: 'Your profile and offer packaged, first content out in days.' },
  { img: IMG.camera, title: 'Confidence on camera', text: 'Tania films with you, so the camera stops feeling scary.' },
];

export function WarmWhatYouGet() {
  return (
    <section className="px-5 py-12">
      <div className="max-w-[1080px] mx-auto">
        <H2>What you get in {CASES_DAYS} days</H2>
        <div className="grid md:grid-cols-3 gap-5">
          {gets.map((g, i) => (
            <div key={g.title} className="rounded-[24px] bg-white overflow-hidden border border-[#e6e0da]" style={{ boxShadow: '0 20px 50px rgba(90,0,22,0.08)' }}>
              {i === 1 ? (
                <div className="w-full aspect-[4/3] flex items-center justify-center" style={{ background: blend }}>
                  <iconify-icon icon="solar:rocket-2-linear" width="64" height="64" style={{ color: '#fff' }} />
                </div>
              ) : (
                <Pic src={g.img} alt={g.title} className="w-full aspect-[4/3] object-cover" />
              )}
              <div className="p-6">
                <h3 className="text-[1.1rem] font-semibold mb-1.5" style={{ color: ink, fontFamily: font }}>{g.title}</h3>
                <p className="text-[0.92rem] leading-[1.55]" style={{ color: muted, fontFamily: font }}>{g.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 3. Point A to point B
export function WarmAtoB() {
  return (
    <section className="px-5 py-12">
      <div className="max-w-[760px] mx-auto grid sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-[24px] border border-[#cfdcf0]" style={{ background: 'rgba(23,90,232,0.07)' }}>
          <p className="text-[0.7rem] uppercase tracking-[0.2em] font-semibold mb-2" style={{ color: blue, fontFamily: font }}>Day 1</p>
          <p className="text-[1.05rem] leading-[1.5]" style={{ color: ink, fontFamily: font }}>Lots of ideas, doubts, and no clear plan.</p>
        </div>
        <div className="p-6 rounded-[24px] text-white" style={{ background: `linear-gradient(135deg, #5a0016 0%, ${burgundy} 100%)`, boxShadow: '0 20px 50px rgba(128,0,32,0.25)' }}>
          <p className="text-[0.7rem] uppercase tracking-[0.2em] font-semibold mb-2 text-white/70" style={{ fontFamily: font }}>Day {CASES_DAYS}</p>
          <p className="text-[1.05rem] leading-[1.5]" style={{ fontFamily: font }}>A clear strategy, and you know exactly what to do next.</p>
        </div>
      </div>
    </section>
  );
}

// 4. Conditions
const terms = [
  ['solar:users-group-rounded-linear', 'Only for women at the event'],
  ['solar:star-linear', `${CASES_SPOTS} spots, we pick personally`],
  ['solar:videocamera-record-linear', 'A video review at the end is required'],
  ['solar:calendar-linear', `Apply by ${CASES_DEADLINE_LABEL}`],
];

export function WarmTerms() {
  return (
    <section className="px-5 py-12">
      <div className="max-w-[760px] mx-auto">
        <H2>The conditions</H2>
        <ul className="grid sm:grid-cols-2 gap-3">
          {terms.map(([icon, t]) => (
            <li key={t} className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#e6e0da]">
              <span className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center" style={{ background: 'rgba(128,0,32,0.08)' }}>
                <iconify-icon icon={icon} width="20" height="20" style={{ color: burgundy }} />
              </span>
              <span className="text-[0.95rem] font-medium" style={{ color: ink, fontFamily: font }}>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

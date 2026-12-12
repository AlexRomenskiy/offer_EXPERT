import { useEffect, useState } from 'react';
import {
  CASES_SPOTS,
  CASES_DAYS,
  CASES_DEADLINE,
  CASES_DEADLINE_LABEL,
  isCasesOpen,
} from '../../config/ubrandCases';
import { TANIA_NAME, OLEXANDR_NAME } from '../../config/ubrand';

const fontStack = "'Manrope', sans-serif";
const monoStack = "'JetBrains Mono', monospace";

const accent = {
  fontFamily: "'Playfair Display', serif",
  fontStyle: 'italic',
  fontWeight: 500,
  background: 'linear-gradient(135deg, #ffffff 0%, #60a5fa 70%, #175ae8 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

function useCountdown() {
  const end = new Date(CASES_DEADLINE).getTime();
  const [left, setLeft] = useState(Math.max(0, end - Date.now()));
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, end - Date.now())), 1000);
    return () => clearInterval(t);
  }, [end]);
  const s = Math.floor(left / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

function Countdown() {
  const { d, h, m, s } = useCountdown();
  const cells = [
    [d, 'days'],
    [h, 'hrs'],
    [m, 'min'],
    [s, 'sec'],
  ];
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {cells.map(([v, l]) => (
        <div
          key={l}
          className="w-[62px] sm:w-[72px] py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-center"
        >
          <div className="text-white text-[1.4rem] sm:text-[1.6rem] font-medium tabular-nums" style={{ fontFamily: fontStack }}>
            {String(v).padStart(2, '0')}
          </div>
          <div className="text-[9.5px] uppercase tracking-[0.18em] text-white/50" style={{ fontFamily: monoStack }}>
            {l}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ApplyButton({ label = 'Apply for a spot' }) {
  const go = () => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <button
      type="button"
      onClick={go}
      className="group inline-flex overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_40px_-10px_rgba(234,88,12,0.5)] focus:outline-none text-sm font-medium text-white tracking-wide rounded-full px-10 relative items-center justify-center"
      style={{ fontFamily: fontStack, height: '60px' }}
    >
      <div className="absolute inset-0 -z-20 rounded-full overflow-hidden p-[1px] pointer-events-none">
        <div
          className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0_280deg,#fb923c_320deg,#f97316_360deg)]"
          style={{ animation: 'beam-spin 3s linear infinite' }}
        />
        <div className="absolute inset-[1px] rounded-full bg-zinc-950" />
      </div>
      <div className="-z-10 overflow-hidden rounded-full absolute top-[2px] right-[2px] bottom-[2px] left-[2px] bg-zinc-950 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-orange-600/40 via-orange-700/15 to-transparent" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-1/2 bg-orange-500/30 blur-2xl rounded-full transition-colors duration-500 group-hover:bg-orange-400/55" />
      </div>
      <span className="relative z-10 text-white/90 transition-colors group-hover:text-white">{label}</span>
      <iconify-icon
        icon="solar:arrow-down-linear"
        width="16"
        height="16"
        class="relative z-10 ml-2 transition-transform duration-300 group-hover:translate-y-0.5"
        style={{ color: '#fff' }}
      />
    </button>
  );
}

export default function CasesHero() {
  const open = isCasesOpen();
  return (
    <section className="relative p-2 sm:p-5">
      <div
        className="relative w-full rounded-[28px] sm:rounded-[36px] overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #020f2d 0%, #0a1a3d 52%, #0c2a6b 100%)',
          boxShadow: '0 30px 50px rgba(15,23,42,0.35), 0 70px 120px rgba(15,23,42,0.22)',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.10] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
            backgroundSize: '22px 22px',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, transparent 0%, transparent 40%, black 85%)',
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, transparent 0%, transparent 40%, black 85%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -top-28 left-1/2 -translate-x-1/2 w-[760px] h-[620px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle at center, rgba(23,90,232,0.28), transparent 62%)' }}
        />

        <div className="relative z-10 flex items-center justify-between px-6 md:px-8 lg:px-12 pt-6">
          <div className="flex items-center gap-2.5">
            <img src="/logo/mark-on-light.png" alt="CRAFT LIONS" className="w-9 h-9 sm:w-10 sm:h-10 object-contain" />
            <span className="text-[15px] sm:text-[16px] font-semibold tracking-[0.01em]">
              <span className="text-white">CRAFT</span>
              <span className="text-[#60a5fa] ml-1.5">LIONS</span>
            </span>
          </div>
          <span className="text-[11px] tracking-[0.22em] uppercase text-white/45" style={{ fontFamily: monoStack }}>
            U-Brand
          </span>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-6 md:px-8 pt-10 pb-12 lg:pt-12 lg:pb-16 flex flex-col items-center text-center">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-6"
            style={{ background: 'rgba(251,146,60,0.12)', border: '1px solid rgba(251,146,60,0.40)' }}
          >
            <iconify-icon icon="solar:lock-keyhole-linear" width="15" height="15" style={{ color: '#fb923c' }} />
            <span
              className="text-[9.5px] sm:text-[12px] tracking-[0.05em] sm:tracking-[0.10em] uppercase text-orange-200"
              style={{ fontFamily: monoStack }}
            >
              {open ? 'For event participants only' : 'Applications are closed'}
            </span>
          </div>

          <p
            className="text-[9.5px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.24em] uppercase text-[#7fb0ff] mb-4"
            style={{ fontFamily: monoStack }}
          >
            {TANIA_NAME} &amp; {OLEXANDR_NAME} · Co-founders of Craft Lions
          </p>

          <h1 className="font-light mb-5 text-white" style={{ fontFamily: fontStack, lineHeight: 1.14 }}>
            <span className="block font-medium text-[2.1rem] sm:text-[3.1rem] lg:text-[3.6rem] tracking-[0.01em]">
              We’re taking <span style={accent}>{CASES_SPOTS} cases</span>
            </span>
            <span className="block font-medium text-[2.1rem] sm:text-[3.1rem] lg:text-[3.6rem] tracking-[0.01em]">
              {CASES_DAYS} days of work, <span style={accent}>free</span>
            </span>
          </h1>

          <p
            className="max-w-[35rem] text-[0.98rem] sm:text-[1.05rem] leading-[1.6] text-slate-200/85 mb-8"
            style={{ fontFamily: fontStack }}
          >
            For women at today’s event only. We pick {CASES_SPOTS} of you and work on your personal brand and
            marketing together for {CASES_DAYS} days: strategy, a fast launch, and {TANIA_NAME} on camera with you
            if you need it. You leave with a clear strategy and next steps. In return: honest feedback and a
            video review.
          </p>

          {open ? (
            <>
              <ApplyButton />
              <p className="text-[11px] text-slate-300/70 mt-3 mb-8 tracking-[0.02em]" style={{ fontFamily: monoStack }}>
                Applications close {CASES_DEADLINE_LABEL} (Vancouver time)
              </p>
              <Countdown />
            </>
          ) : (
            <p className="text-[0.95rem] text-slate-200/85" style={{ fontFamily: fontStack }}>
              Thank you for your interest. We’re now reviewing applications and will contact the people we pick.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

import { CASES_SPOTS, CASES_DAYS, CASES_DEADLINE_LABEL } from '../../config/ubrandCases';
import { TANIA_NAME } from '../../config/ubrand';

const fontStack = "'Manrope', sans-serif";
const monoStack = "'JetBrains Mono', monospace";

const glass = {
  boxShadow: '0 28px 80px rgba(148,163,184,0.14), 0 8px 24px rgba(15,23,42,0.05)',
};

function Eyebrow({ children }) {
  return (
    <p className="text-[11px] tracking-[0.24em] uppercase text-slate-500 mb-3 text-center" style={{ fontFamily: monoStack }}>
      {children}
    </p>
  );
}

function Title({ children }) {
  return (
    <h2
      className="text-[1.8rem] sm:text-[2.3rem] text-slate-950 font-light text-center mb-10 leading-[1.2]"
      style={{ fontFamily: fontStack }}
    >
      {children}
    </h2>
  );
}

const gets = [
  {
    icon: 'solar:compass-linear',
    title: 'Brand & social strategy',
    text: 'Who you are for, what you say, and a content plan you can keep running on your own.',
  },
  {
    icon: 'solar:rocket-2-linear',
    title: 'Fast launch',
    text: 'Your profile and offer packaged, and the first content out within days, not months.',
  },
  {
    icon: 'solar:videocamera-record-linear',
    title: `On camera with ${TANIA_NAME}`,
    text: 'If the camera feels hard, Tania works with you so filming feels natural and sounds like you.',
  },
  {
    icon: 'solar:graph-up-linear',
    title: 'Marketing behind it',
    text: 'The packaging and a simple path that turns attention into real inquiries.',
  },
];

const steps = [
  ['Apply', `Fill in the form below by ${CASES_DEADLINE_LABEL}.`],
  ['We pick 5', 'We read every application and personally contact the people we choose.'],
  [`${CASES_DAYS} days together`, 'Strategy, launch and camera work, side by side with you.'],
  ['Feedback', 'You tell us honestly how it went and record a short video review (required).'],
  ['Your choice', 'Keep going with us, or carry on alone with the strategy you now have.'],
];

const fit = [
  `Ready to give 15 minutes a day for ${CASES_DAYS} days`,
  'Open to showing up on camera, even if it feels new',
  'Ready to record a video review and let us share your case',
  'Here at the event, with a business or service to grow',
];

export function CasesWhatYouGet() {
  return (
    <section className="px-4 sm:px-6 py-16 lg:py-20">
      <div className="max-w-[1100px] mx-auto">
        <Eyebrow>What you get</Eyebrow>
        <Title>From point A to point B in {CASES_DAYS} days</Title>
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="p-6 rounded-[24px] bg-white/40 border border-white/60" style={glass}>
            <p className="text-[10px] uppercase tracking-[0.22em] text-slate-500 mb-2" style={{ fontFamily: monoStack }}>Point A · day 1</p>
            <p className="text-[0.98rem] text-slate-700 leading-[1.55]" style={{ fontFamily: fontStack }}>
              Lots of ideas, doubts about the camera, posting when there’s time, and no clear plan.
            </p>
          </div>
          <div className="p-6 rounded-[24px] text-white" style={{ background: 'linear-gradient(135deg, #020f2d 0%, #175ae8 100%)', boxShadow: '0 20px 50px rgba(23,90,232,0.25)' }}>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#bcd4ff] mb-2" style={{ fontFamily: monoStack }}>Point B · day {CASES_DAYS}</p>
            <p className="text-[0.98rem] leading-[1.55]" style={{ fontFamily: fontStack }}>
              A clear strategy, a packaged offer, first content out, and you know exactly what to do next.
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 lg:gap-5">
          {gets.map((g) => (
            <div key={g.title} className="p-6 lg:p-7 rounded-[24px] bg-white/60 backdrop-blur-xl border border-white/60" style={glass}>
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center mb-4"
                style={{ background: 'linear-gradient(135deg, #020f2d 0%, #175ae8 100%)' }}
              >
                <iconify-icon icon={g.icon} width="20" height="20" style={{ color: '#fff' }} />
              </div>
              <h3 className="text-[1.08rem] text-slate-900 font-semibold mb-1.5" style={{ fontFamily: fontStack }}>
                {g.title}
              </h3>
              <p className="text-[0.93rem] text-slate-600 leading-[1.55]" style={{ fontFamily: fontStack }}>
                {g.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CasesHowItWorks() {
  return (
    <section className="px-4 sm:px-6 py-16 lg:py-20">
      <div className="max-w-[880px] mx-auto">
        <Eyebrow>How it works</Eyebrow>
        <Title>Simple, and nothing to pay</Title>
        <ol className="space-y-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="flex items-start gap-4 p-5 rounded-[20px] bg-white/60 border border-white/60" style={glass}>
              <span
                className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-white text-[0.9rem] font-semibold"
                style={{ fontFamily: fontStack, background: 'linear-gradient(135deg, #020f2d 0%, #175ae8 100%)' }}
              >
                {i + 1}
              </span>
              <div>
                <p className="text-[1rem] text-slate-900 font-semibold" style={{ fontFamily: fontStack }}>{t}</p>
                <p className="text-[0.92rem] text-slate-600 leading-[1.55]" style={{ fontFamily: fontStack }}>{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function CasesWhoFits() {
  return (
    <section className="px-4 sm:px-6 py-16 lg:py-20">
      <div
        className="max-w-[880px] mx-auto p-7 sm:p-10 rounded-[28px] text-center"
        style={{ background: 'linear-gradient(135deg, #020f2d 0%, #0c2a6b 100%)', boxShadow: '0 30px 60px rgba(15,23,42,0.30)' }}
      >
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#7fb0ff] mb-3" style={{ fontFamily: monoStack }}>
          Only {CASES_SPOTS} spots
        </p>
        <h2 className="text-[1.7rem] sm:text-[2.1rem] text-white font-light mb-3 leading-[1.2]" style={{ fontFamily: fontStack }}>
          We don’t take everyone
        </h2>
        <p className="text-[0.95rem] text-slate-200/80 mb-7 max-w-[32rem] mx-auto" style={{ fontFamily: fontStack }}>
          This is free, so we choose carefully. We’re looking for people who are:
        </p>
        <ul className="grid sm:grid-cols-2 gap-3 text-left">
          {fit.map((f) => (
            <li key={f} className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.06] border border-white/10">
              <iconify-icon icon="solar:check-circle-line-duotone" width="18" height="18" style={{ color: '#60a5fa', marginTop: '2px', flexShrink: 0 }} />
              <span className="text-[0.92rem] text-slate-100 leading-[1.5]" style={{ fontFamily: fontStack }}>{f}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

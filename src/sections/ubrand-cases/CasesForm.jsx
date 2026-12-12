import { useState } from 'react';
import {
  CASES_SPOTS,
  CASES_DAYS,
  CASES_DEADLINE_LABEL,
  CASES_FALLBACK_EMAIL,
  isCasesOpen,
} from '../../config/ubrandCases';

const fontStack = "'Montserrat', sans-serif";
const monoStack = "'Montserrat', sans-serif";

const inputCls =
  'w-full px-4 rounded-xl bg-white border border-slate-200 text-slate-900 text-[0.95rem] placeholder:text-slate-400 focus:outline-none focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/20 transition';

const TEXT_FIELDS = [
  { name: 'name', label: 'Your name', placeholder: 'Jane Doe', required: true },
  { name: 'business', label: 'Your business', placeholder: 'Studio, practice or brand name', required: true },
  { name: 'link', label: 'Instagram or website', placeholder: '@yourhandle or yoursite.com' },
  { name: 'what', label: 'What you do and for whom, in one sentence', placeholder: 'I help new moms in Langford get back to fitness', required: true },
  { name: 'social', label: 'How you run social media now', placeholder: 'e.g. post 1-2 times a week, about 800 followers', required: true },
  { name: 'goal', label: 'Your main goal for the next 3 months', placeholder: 'e.g. 10 new clients a month from Instagram', required: true },
];

const BLOCKERS = ['Being on camera', 'No time', 'No clear strategy', 'Not sure what to post', 'Other'];

const EMPTY = {
  name: '', business: '', link: '', what: '', social: '', goal: '',
  blockers: [], ready: '', review: '', why: '', contact: '', company: '',
};

const LABELS = {
  name: 'Name', business: 'Business', link: 'Instagram / site', what: 'What & for whom',
  social: 'Social media now', goal: 'Goal (3 months)', blockers: 'Holds back',
  ready: '15 min a day for 15 days', review: 'Video review + case', why: 'Why me', contact: 'Contact',
};

function Label({ children, required }) {
  return (
    <span className="block text-[11px] uppercase tracking-[0.14em] text-slate-500 mb-1.5" style={{ fontFamily: monoStack }}>
      {children}
      {required && <span className="text-[#800020]"> *</span>}
    </span>
  );
}

function YesNo({ name, value, onChange, label }) {
  return (
    <fieldset>
      <Label required>{label}</Label>
      <div className="flex gap-2">
        {['Yes', 'No'].map((opt) => (
          <label
            key={opt}
            className={`flex-1 h-12 rounded-xl border flex items-center justify-center cursor-pointer text-[0.95rem] transition ${
              value === opt ? 'border-[#800020] bg-[#800020]/[0.06] text-slate-900' : 'border-slate-200 bg-white text-slate-600'
            }`}
            style={{ fontFamily: fontStack }}
          >
            <input type="radio" name={name} value={opt} required checked={value === opt} onChange={onChange} className="sr-only" />
            {opt}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function CasesForm() {
  const [values, setValues] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | done | error | closed
  const open = isCasesOpen();

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const toggleBlocker = (b) =>
    setValues((v) => ({
      ...v,
      blockers: v.blockers.includes(b) ? v.blockers.filter((x) => x !== b) : [...v.blockers, b],
    }));

  const mailtoHref = () => {
    const body = Object.entries(LABELS)
      .map(([k, l]) => `${l}: ${Array.isArray(values[k]) ? values[k].join(', ') : values[k]}`)
      .join('\n');
    return `mailto:${CASES_FALLBACK_EMAIL}?subject=${encodeURIComponent('U-Brand case application')}&body=${encodeURIComponent(body)}`;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (!isCasesOpen()) return setStatus('closed');
    setStatus('sending');
    try {
      const res = await fetch('/api/ubrand-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (res.status === 410) return setStatus('closed');
      if (!res.ok) throw new Error('bad status');
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  let content;
  if (!open || status === 'closed') {
    content = (
      <div className="text-center py-6">
        <h3 className="text-[1.3rem] text-slate-900 font-semibold mb-2" style={{ fontFamily: fontStack }}>
          Applications are closed
        </h3>
        <p className="text-[0.95rem] text-slate-600 leading-[1.6]" style={{ fontFamily: fontStack }}>
          Thank you for your interest. We’re reviewing applications and will contact the people we pick.
        </p>
      </div>
    );
  } else if (status === 'done') {
    content = (
      <div className="text-center py-6">
        <div
          className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #5a0016 0%, #800020 100%)' }}
        >
          <iconify-icon icon="solar:check-circle-line-duotone" width="28" height="28" style={{ color: '#fff' }} />
        </div>
        <h3 className="text-[1.3rem] text-slate-900 font-semibold mb-2" style={{ fontFamily: fontStack }}>
          Thank you, your application is in
        </h3>
        <p className="text-[0.95rem] text-slate-600 leading-[1.6]" style={{ fontFamily: fontStack }}>
          We’ll read it carefully. If you’re one of the {CASES_SPOTS}, Tania or Olexandr will contact you personally after {CASES_DEADLINE_LABEL}.
        </p>
      </div>
    );
  } else {
    content = (
      <form onSubmit={submit} className="flex flex-col gap-4">
        <input
          type="text" name="company" tabIndex={-1} autoComplete="off" value={values.company}
          onChange={set('company')} className="hidden" aria-hidden="true"
        />

        {TEXT_FIELDS.map((f) => (
          <label key={f.name} className="block">
            <Label required={f.required}>{f.label}</Label>
            <input
              type="text" required={f.required} placeholder={f.placeholder} value={values[f.name]}
              onChange={set(f.name)} className={`${inputCls} h-12`} style={{ fontFamily: fontStack }}
            />
          </label>
        ))}

        <fieldset>
          <Label>What holds you back most? Pick any</Label>
          <div className="flex flex-wrap gap-2">
            {BLOCKERS.map((b) => {
              const on = values.blockers.includes(b);
              return (
                <button
                  type="button" key={b} onClick={() => toggleBlocker(b)}
                  className={`px-4 h-10 rounded-full border text-[0.9rem] transition ${
                    on ? 'border-[#800020] bg-[#800020]/[0.08] text-slate-900' : 'border-slate-200 bg-white text-slate-600'
                  }`}
                  style={{ fontFamily: fontStack }}
                  aria-pressed={on}
                >
                  {b}
                </button>
              );
            })}
          </div>
        </fieldset>

        <YesNo name="ready" value={values.ready} onChange={set('ready')} label={`Ready to give 15 minutes a day for ${CASES_DAYS} days?`} />
        <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white cursor-pointer">
          <input
            type="checkbox" required checked={values.review === 'Yes'}
            onChange={(e) => setValues((v) => ({ ...v, review: e.target.checked ? 'Yes' : '' }))}
            className="mt-1 w-4 h-4 accent-[#800020] shrink-0"
          />
          <span className="text-[0.92rem] text-slate-700 leading-[1.5]" style={{ fontFamily: fontStack }}>
            I agree to record a short video review at the end and to let Craft Lions share my case. This is required to take part.
            <span className="text-[#800020]"> *</span>
          </span>
        </label>

        <label className="block">
          <Label required>Why should you be one of the {CASES_SPOTS}?</Label>
          <textarea
            required rows={4} value={values.why} onChange={set('why')}
            placeholder="A few honest lines are enough"
            className={`${inputCls} py-3 resize-y`} style={{ fontFamily: fontStack }}
          />
        </label>

        <label className="block">
          <Label required>Phone or email</Label>
          <input
            type="text" required value={values.contact} onChange={set('contact')}
            placeholder="+1 250 555 1234 or you@email.com"
            className={`${inputCls} h-12`} style={{ fontFamily: fontStack }}
          />
        </label>

        <button
          type="submit" disabled={status === 'sending'}
          className="w-full mt-2 inline-flex h-[54px] items-center justify-center gap-2 rounded-full text-white text-[0.98rem] font-medium transition-all hover:translate-y-[-1px] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
          style={{
            fontFamily: fontStack,
            background: 'linear-gradient(135deg, #175ae8 0%, #5a2a8a 45%, #800020 100%)',
            boxShadow: '0 14px 38px rgba(128,0,32,0.28), inset 0 1px 0 rgba(255,255,255,0.20)',
          }}
        >
          {status === 'sending' ? 'Sending…' : 'Send my application'}
          {status !== 'sending' && <iconify-icon icon="solar:arrow-right-linear" width="18" height="18" />}
        </button>

        {status === 'error' && (
          <p className="text-center text-[0.88rem] text-red-500" style={{ fontFamily: fontStack }}>
            Something went wrong. Please try again, or{' '}
            <a href={mailtoHref()} className="underline">send your answers by email</a>.
          </p>
        )}

        <p className="text-center text-[11px] text-slate-400 tracking-[0.02em]" style={{ fontFamily: monoStack }}>
          Free · no payment · we only contact the people we pick
        </p>
      </form>
    );
  }

  return (
    <section id="apply" className="px-4 sm:px-6 py-16 lg:py-20 scroll-mt-4">
      <div className="max-w-[620px] mx-auto">
        <p className="text-[11px] tracking-[0.24em] uppercase text-slate-500 mb-3 text-center" style={{ fontFamily: monoStack }}>
          Apply by {CASES_DEADLINE_LABEL}
        </p>
        <h2 className="text-[1.8rem] sm:text-[2.3rem] text-[#1a1a1a] font-semibold tracking-[-0.02em] text-center mb-3 leading-[1.2]" style={{ fontFamily: fontStack }}>
          Apply for one of {CASES_SPOTS} spots
        </h2>
        <p className="text-[0.95rem] text-slate-600 text-center mb-8" style={{ fontFamily: fontStack }}>
          About 3 minutes. Late applications aren’t accepted.
        </p>
        <div
          className="rounded-[28px] bg-white border border-[#e6e0da] p-6 sm:p-8"
          style={{ boxShadow: '0 28px 80px rgba(90,0,22,0.10), 0 8px 24px rgba(15,23,42,0.06)' }}
        >
          {content}
        </div>
      </div>
    </section>
  );
}

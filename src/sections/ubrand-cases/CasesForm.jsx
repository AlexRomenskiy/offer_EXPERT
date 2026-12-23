// Step-by-step application: one question per screen, only this card changes.
// Answers and the current step are kept in localStorage, so scrolling away or
// reloading doesn't lose anything. Posts to /api/ubrand-apply (Telegram).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CASES_SPOTS,
  CASES_DAYS,
  CASES_DEADLINE_LABEL,
  CASES_FALLBACK_EMAIL,
  isCasesOpen,
} from '../../config/ubrandCases';

const font = "'Montserrat', sans-serif";
const ink = '#1a1a1a';
const muted = '#555555';
const blend = 'linear-gradient(135deg, #175ae8 0%, #5a2a8a 45%, #800020 100%)';
const STORE = 'ubrand-apply-v2';

const inputCls =
  'w-full h-12 px-4 rounded-xl bg-white border border-[#ddd6ce] text-[#1a1a1a] text-[1rem] placeholder:text-[#9a928c] focus:outline-none focus:border-[#5a2a8a] focus:ring-2 focus:ring-[#5a2a8a]/15 transition';

const BLOCKERS = ['Being on camera', 'No time', 'No clear strategy', 'Not sure what to post', 'Something else'];

const EMPTY = { name: '', contact: '', link: '', what: '', goal: '', blockers: [], ready: false, review: false, company: '' };

const STEPS = [
  { key: 'you', title: 'Let’s start with you', valid: (v) => v.name.trim() && v.contact.trim() },
  { key: 'link', title: 'Where can we see your work?', valid: () => true, optional: true },
  { key: 'what', title: 'What do you do, and for whom?', valid: (v) => v.what.trim() },
  { key: 'goal', title: 'What do you want in the next 3 months?', valid: (v) => v.goal.trim() },
  { key: 'blockers', title: 'What holds you back most?', valid: () => true, optional: true },
  { key: 'agree', title: 'Last step', valid: (v) => v.ready && v.review },
];

const LABELS = {
  name: 'Name', contact: 'Contact', link: 'Instagram / site', what: 'What & for whom',
  goal: 'Goal (3 months)', blockers: 'Holds back', ready: '15 min a day', review: 'Video review + case',
};

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (raw && raw.values) return { values: { ...EMPTY, ...raw.values }, step: raw.step || 0, status: raw.status === 'done' ? 'done' : 'idle' };
  } catch (e) { /* storage blocked */ }
  return { values: EMPTY, step: 0, status: 'idle' };
}

function Label({ children }) {
  return (
    <span className="block text-[0.7rem] uppercase tracking-[0.16em] font-semibold mb-1.5" style={{ color: muted, fontFamily: font }}>
      {children}
    </span>
  );
}

function Check({ checked, onChange, children }) {
  return (
    <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition ${checked ? 'border-[#5a2a8a] bg-[#5a2a8a]/[0.05]' : 'border-[#ddd6ce] bg-white'}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 w-4 h-4 shrink-0 accent-[#5a2a8a]" />
      <span className="text-[0.95rem] leading-[1.5]" style={{ color: ink, fontFamily: font }}>{children}</span>
    </label>
  );
}

export default function CasesForm() {
  const init = load();
  const [values, setValues] = useState(init.values);
  const [step, setStep] = useState(Math.min(init.step, STEPS.length - 1));
  const [status, setStatus] = useState(init.status); // idle | sending | done | error | closed
  const open = isCasesOpen();

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ values, step, status: status === 'done' ? 'done' : 'idle' }));
    } catch (e) { /* storage blocked */ }
  }, [values, step, status]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const setVal = (key, val) => setValues((v) => ({ ...v, [key]: val }));
  const toggleBlocker = (b) =>
    setValues((v) => ({ ...v, blockers: v.blockers.includes(b) ? v.blockers.filter((x) => x !== b) : [...v.blockers, b] }));

  const current = STEPS[step];
  const canNext = Boolean(current.valid(values));
  const isLast = step === STEPS.length - 1;

  const mailtoHref = () => {
    const body = Object.entries(LABELS)
      .map(([k, l]) => `${l}: ${Array.isArray(values[k]) ? values[k].join(', ') : typeof values[k] === 'boolean' ? (values[k] ? 'Yes' : 'No') : values[k]}`)
      .join('\n');
    return `mailto:${CASES_FALLBACK_EMAIL}?subject=${encodeURIComponent('U-Brand case application')}&body=${encodeURIComponent(body)}`;
  };

  const submit = async () => {
    if (status === 'sending') return;
    if (!isCasesOpen()) return setStatus('closed');
    setStatus('sending');
    try {
      const res = await fetch('/api/ubrand-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, ready: values.ready ? 'Yes' : 'No', review: values.review ? 'Yes' : 'No' }),
      });
      if (res.status === 410) return setStatus('closed');
      if (!res.ok) throw new Error('bad status');
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  const next = (e) => {
    e?.preventDefault();
    if (!canNext) return;
    if (isLast) submit();
    else setStep((s) => s + 1);
  };

  let body;
  if (!open || status === 'closed') {
    body = (
      <div className="text-center py-6">
        <h3 className="text-[1.3rem] font-semibold mb-2" style={{ color: ink, fontFamily: font }}>Applications are closed</h3>
        <p className="text-[0.95rem] leading-[1.6]" style={{ color: muted, fontFamily: font }}>
          Thank you for your interest. We’re reviewing applications and will contact the people we pick.
        </p>
      </div>
    );
  } else if (status === 'done') {
    body = (
      <div className="text-center py-6">
        <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: blend }}>
          <iconify-icon icon="solar:check-circle-line-duotone" width="28" height="28" style={{ color: '#fff' }} />
        </div>
        <h3 className="text-[1.3rem] font-semibold mb-2" style={{ color: ink, fontFamily: font }}>Thank you, your application is in</h3>
        <p className="text-[0.95rem] leading-[1.6]" style={{ color: muted, fontFamily: font }}>
          We read every one. If you’re one of the {CASES_SPOTS}, Tania or Oleksandr will contact you personally after {CASES_DEADLINE_LABEL}.
        </p>
      </div>
    );
  } else {
    const pct = Math.round(((step + 1) / STEPS.length) * 100);
    body = (
      <form onSubmit={next}>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={set('company')} className="hidden" aria-hidden="true" />

        {/* Progress */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[0.75rem] font-semibold" style={{ color: muted, fontFamily: font }}>
            Question {step + 1} of {STEPS.length}
          </span>
          <span className="text-[0.75rem]" style={{ color: muted, fontFamily: font }}>
            {STEPS.length - step - 1 === 0 ? 'Last one' : `${STEPS.length - step - 1} left`}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-[#ece6e1] overflow-hidden mb-6" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: blend }} />
        </div>

        <h3 className="text-[1.3rem] sm:text-[1.45rem] font-semibold tracking-[-0.01em] mb-5" style={{ color: ink, fontFamily: font }}>
          {current.title}
        </h3>

        <div className="min-h-[150px] flex flex-col gap-4">
          {current.key === 'you' && (
            <>
              <label className="block">
                <Label>Your name</Label>
                <input className={inputCls} style={{ fontFamily: font }} placeholder="Jane Doe" value={values.name} onChange={set('name')} autoComplete="name" />
              </label>
              <label className="block">
                <Label>Phone or email, so we can reach you</Label>
                <input className={inputCls} style={{ fontFamily: font }} placeholder="+1 250 555 1234 or you@email.com" value={values.contact} onChange={set('contact')} />
              </label>
            </>
          )}
          {current.key === 'link' && (
            <label className="block">
              <Label>Instagram or website (optional)</Label>
              <input className={inputCls} style={{ fontFamily: font }} placeholder="@yourhandle or yoursite.com" value={values.link} onChange={set('link')} />
              <span className="block text-[0.8rem] mt-2" style={{ color: muted, fontFamily: font }}>No account yet? That’s fine, skip this one.</span>
            </label>
          )}
          {current.key === 'what' && (
            <label className="block">
              <Label>One sentence is enough</Label>
              <textarea rows={3} className={`${inputCls} h-auto py-3 resize-none`} style={{ fontFamily: font }} placeholder="I help new moms in Langford get back to fitness" value={values.what} onChange={set('what')} />
            </label>
          )}
          {current.key === 'goal' && (
            <label className="block">
              <Label>Your main goal</Label>
              <textarea rows={3} className={`${inputCls} h-auto py-3 resize-none`} style={{ fontFamily: font }} placeholder="e.g. 10 new clients a month from Instagram" value={values.goal} onChange={set('goal')} />
            </label>
          )}
          {current.key === 'blockers' && (
            <div>
              <Label>Pick any that fit</Label>
              <div className="flex flex-wrap gap-2">
                {BLOCKERS.map((b) => {
                  const on = values.blockers.includes(b);
                  return (
                    <button
                      type="button" key={b} onClick={() => toggleBlocker(b)} aria-pressed={on}
                      className={`px-4 h-11 rounded-full border text-[0.92rem] transition ${on ? 'border-[#5a2a8a] bg-[#5a2a8a]/[0.08]' : 'border-[#ddd6ce] bg-white'}`}
                      style={{ color: ink, fontFamily: font }}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {current.key === 'agree' && (
            <>
              <Check checked={values.ready} onChange={(c) => setVal('ready', c)}>
                I can give about 15 minutes a day on average for {CASES_DAYS} days, reply on time and come to the meetings.
              </Check>
              <Check checked={values.review} onChange={(c) => setVal('review', c)}>
                At the end I’ll record a short video review on my phone (1 to 2 minutes), and Craft Lions can share my case.
              </Check>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 mt-6">
          {step > 0 && (
            <button
              type="button" onClick={() => setStep((s) => s - 1)}
              className="h-[52px] px-5 rounded-full border border-[#ddd6ce] bg-white text-[0.95rem] font-medium"
              style={{ color: ink, fontFamily: font }}
            >
              Back
            </button>
          )}
          <button
            type="submit" disabled={!canNext || status === 'sending'}
            className="flex-1 h-[52px] rounded-full text-white text-[0.98rem] font-semibold inline-flex items-center justify-center gap-2 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
            style={{ fontFamily: font, background: blend, boxShadow: '0 14px 34px rgba(90,42,138,0.25)' }}
          >
            {status === 'sending' ? 'Sending…' : isLast ? 'Send my application' : current.optional && !values[current.key]?.length ? 'Skip' : 'Next'}
            {status !== 'sending' && <iconify-icon icon="solar:arrow-right-linear" width="18" height="18" />}
          </button>
        </div>

        {status === 'error' && (
          <p className="text-center text-[0.88rem] text-red-600 mt-3" style={{ fontFamily: font }}>
            Something went wrong. Please try again, or <a href={mailtoHref()} className="underline">send your answers by email</a>.
          </p>
        )}

        <p className="text-center text-[0.72rem] mt-4" style={{ color: '#8a827c', fontFamily: font }}>
          We use your answers only to pick the {CASES_SPOTS} cases. <Link to="/en/privacy" className="underline">Privacy</Link>
        </p>
      </form>
    );
  }

  return (
    <section id="apply" className="px-4 sm:px-6 py-14 scroll-mt-4">
      <div className="max-w-[560px] mx-auto">
        <h2 className="text-[1.7rem] sm:text-[2.2rem] font-semibold tracking-[-0.02em] text-center mb-2 leading-[1.15]" style={{ color: ink, fontFamily: font }}>
          Apply for one of {CASES_SPOTS} spots
        </h2>
        <p className="text-[0.95rem] text-center mb-7" style={{ color: muted, fontFamily: font }}>
          6 short questions, about 2 minutes. Open until {CASES_DEADLINE_LABEL}.
        </p>
        <div className="rounded-[28px] bg-white border border-[#e6e0da] p-6 sm:p-8" style={{ boxShadow: '0 28px 80px rgba(90,42,138,0.10)' }}>
          {body}
        </div>
      </div>
    </section>
  );
}

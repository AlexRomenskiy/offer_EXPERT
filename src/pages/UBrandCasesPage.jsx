// U-Brand "3 free cases" landing at /ubrand.
// Reached by the QR on the printed brochure at the business-women event (Dec 12, 2026).
// Blocks: hero, what you get, the 15 days, point A to B, conditions, application form.
// Visual style: docs/ubrand-craftlions-brand-style.md
// Form -> /api/ubrand-apply -> Telegram. Closes itself after the deadline.

import { useEffect } from 'react';

import { WarmBackground, WarmHero, WarmWhatYouGet, WarmTimeline, WarmAtoB, WarmTerms, WarmFAQ } from '../sections/ubrand-cases/CasesWarm';
import CasesForm from '../sections/ubrand-cases/CasesForm';
import UBrandFooter from '../sections/ubrand/UBrandFooter';

export default function UBrandCasesPage() {
  useEffect(() => {
    document.title = 'U-Brand · 3 free spots · Craft Lions × Tania Lav';
  }, []);

  return (
    <div
      className="relative min-h-screen"
      style={{
        fontFamily: "'Montserrat', sans-serif",
        // Craft Lions cool blue at the top flowing into Tania's warm red at the bottom
        background: 'linear-gradient(180deg,#dbe7f6 0%,#e9eef6 18%,#f3efec 45%,#f1e3df 70%,#ead0cd 100%)',
      }}
    >
      <WarmBackground />
      <div className="relative z-10">
        <WarmHero />
        <WarmWhatYouGet />
        <WarmTimeline />
        <WarmAtoB />
        <WarmTerms />
        <WarmFAQ />
        <CasesForm />
        <UBrandFooter />
      </div>
    </div>
  );
}

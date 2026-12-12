// U-Brand "5 free cases" landing at /ubrand.
// Reached by the QR on the printed brochure at the business-women event (Dec 12, 2026).
// Five blocks: hero, what you get, point A to B, conditions, application form.
// Form -> /api/ubrand-apply -> Telegram. Closes itself after the deadline.

import { useEffect } from 'react';

import { WarmBackground, WarmHero, WarmWhatYouGet, WarmAtoB, WarmTerms } from '../sections/ubrand-cases/CasesWarm';
import CasesForm from '../sections/ubrand-cases/CasesForm';
import UBrandFooter from '../sections/ubrand/UBrandFooter';

export default function UBrandCasesPage() {
  useEffect(() => {
    document.title = 'U-Brand · 5 free spots · Craft Lions × Tania Lav';
  }, []);

  return (
    <div className="relative" style={{ fontFamily: "'Montserrat', sans-serif" }}>
      <WarmBackground />
      <WarmHero />
      <WarmWhatYouGet />
      <WarmAtoB />
      <WarmTerms />
      <CasesForm />
      <UBrandFooter />
    </div>
  );
}

// U-Brand "5 free cases" landing at /ubrand.
// Reached by the QR on the printed brochure at the business-women event (Dec 12, 2026).
// Application form -> /api/ubrand-apply -> Telegram. Closes itself after the deadline.

import { useEffect } from 'react';

import CasesHero from '../sections/ubrand-cases/CasesHero';
import { CasesWhatYouGet, CasesHowItWorks, CasesWhoFits } from '../sections/ubrand-cases/CasesDetails';
import CasesForm from '../sections/ubrand-cases/CasesForm';
import UBrandDuoSection from '../sections/ubrand/UBrandDuoSection';
import UBrandFooter from '../sections/ubrand/UBrandFooter';

export default function UBrandCasesPage() {
  useEffect(() => {
    document.title = 'U-Brand · 5 free cases · Craft Lions × Tania Lav';
  }, []);

  return (
    <>
      <CasesHero />
      <CasesWhatYouGet />
      <CasesHowItWorks />
      <div className="scroll-focus anim-trigger"><UBrandDuoSection /></div>
      <CasesWhoFits />
      <CasesForm />
      <UBrandFooter />
    </>
  );
}

/** The one plan, as the landing page and the Plus page show it. The price itself is set in Stripe; keep them equal. */
export const PLAN = {
  price: '99',
  unit: 'kr/mån',
  note: 'Inklusive moms. Avsluta när du vill under Konto.',
  lead: 'Allt i gratisversionen, och fyra verktyg för dig som söker på riktigt:',
  /** What Plus does in one sentence, after "Plus ...": the same things as `features`; change them together. */
  summary: 'räknar restiden till din egen plats, mejlar dig nya träffar varje morgon och håller koll på vad du sökt.',
  features: [
    { title: 'Restid från din plats', text: 'Till jobbet, skolan eller en vän, i stället för T-Centralen.' },
    { title: 'Nya träffar varje morgon', text: 'Ett mejl med de nya annonserna som passar din sökning.' },
    { title: 'Anteckningar och visningar', text: 'Håll koll på vad du sökt, vad du sållat bort och när du ska på visning.' },
    { title: 'Din statistik', text: 'Hur många du sökt, totalt och per vecka.' },
  ],
};

/** Free and Plus side by side, for the Plus page: what each row means is in `features`. */
export const COMPARE: { what: string; free: boolean }[] = [
  { what: 'Alla annonser på en karta', free: true },
  { what: 'Filter på hyra, storlek, rum och restid', free: true },
  { what: 'Restid till T-Centralen', free: true },
  { what: 'Restid från din egen plats', free: false },
  { what: 'Mejl med nya träffar varje morgon', free: false },
  { what: 'Anteckningar, markeringar och visningstider', free: false },
  { what: 'Din statistik', free: false },
];

export const SIGN_IN_LABELS = {
  email: 'E-post',
  submit: 'Skicka inloggningslänk',
  sent: 'Kolla din inkorg: klicka på länken i mejlet så är du inloggad.',
  invalid: 'Skriv en giltig e-postadress.',
  google: 'Fortsätt med Google',
  or: 'eller med e-post',
};

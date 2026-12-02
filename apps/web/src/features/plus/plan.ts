/** The one plan, as the landing page and the Plus page show it. The price itself is set in Stripe; keep them equal. */
export const PLAN = {
  price: '99',
  unit: 'kr/mån',
  note: 'Inklusive moms. Avsluta när du vill under Konto.',
  lead: 'För dig som söker på riktigt: var först, räkna rätt restid och tappa aldrig bort en visning.',
  /** What Plus does in one sentence, after "Plus ...": the same things as `features`; change them together. */
  summary: 'räknar restiden till ditt jobb, mejlar dig nya annonser varje morgon och håller koll på dina ansökningar och visningar.',
  features: [
    { title: 'Restid till ditt liv', text: 'Minuterna till jobbet, skolan eller en vän, i stället för till T-Centralen.' },
    { title: 'Var först på nya annonser', text: 'Ett mejl varje morgon med det som kommit ut och passar din sökning.' },
    { title: 'Full koll på dina ansökningar', text: 'Markera det du sökt, bokade visningar och det du sållat bort, och skriv egna anteckningar.' },
    { title: 'Se att det går framåt', text: 'Hur många du sökt, totalt och per vecka.' },
  ],
};

/** Free and Plus side by side, for the Plus page: what each row means is in `features`. */
export const COMPARE: { what: string; free: boolean }[] = [
  { what: 'Alla annonser på en karta', free: true },
  { what: 'Filter på hyra, storlek, rum och restid', free: true },
  { what: 'Restid till T-Centralen', free: true },
  { what: 'Restid från din egen plats', free: false },
  { what: 'Mejl med nya träffar varje morgon', free: false },
  { what: 'Anteckningar och markeringar', free: false },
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

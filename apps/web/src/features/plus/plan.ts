/** The one plan, as the landing page and the Plus page show it. The price itself is set in Stripe; keep them equal. */
export const PLAN = {
  price: '99',
  unit: 'kr/mån',
  note: 'Inklusive moms. Avsluta när du vill under Konto.',
  lead: 'Allt i gratisversionen, och fyra verktyg för dig som söker på riktigt:',
  /** What Plus does in one sentence, after "Plus ...": the same things as `features`; change them together. */
  summary: 'räknar restiden till din egen plats, mejlar dig nya träffar varje morgon och låter dig markera, anteckna och räkna det du sökt.',
  features: [
    { title: 'Restid från din plats', text: 'Välj var restiden räknas till: jobbet, skolan eller en vän. Varje annons visar minuterna dit.' },
    { title: 'Nya träffar varje morgon', text: 'Spara din sökning så mejlar vi de nya annonser som passar. Du slipper kolla själv.' },
    { title: 'Sökt, Sålla och anteckningar', text: 'Markera det du sökt (blått) och det du inte vill ha (grått), och skriv egna anteckningar på annonserna.' },
    { title: 'Din statistik', text: 'Se hur många lägenheter du sökt, totalt och per vecka.' },
  ],
};

/** Free and Plus side by side, for the Plus page: what each row means is in `features`. */
export const COMPARE: { what: string; free: boolean }[] = [
  { what: 'Alla annonser på en karta', free: true },
  { what: 'Filter på hyra, storlek, rum och restid', free: true },
  { what: 'Restid till T-Centralen', free: true },
  { what: 'Restid från din egen plats', free: false },
  { what: 'Mejl med nya träffar varje morgon', free: false },
  { what: 'Sökt, Sålla och anteckningar', free: false },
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

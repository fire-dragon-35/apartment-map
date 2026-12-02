/** The one plan, as the landing page and the Plus page show it. The price itself is set in Stripe; keep them equal. */
export const PLAN = {
  price: '99',
  unit: 'kr/mån',
  note: 'Inklusive moms. Avsluta när du vill under Konto.',
  lead: 'Anpassa kartan efter dina specifika behov:',
  /** What Plus does in one sentence, after "Plus ...": the same things as `features`; change them together. */
  summary: 'låter dig byta centrum på kartan till din egen plats, spara filtreringar och få notifikationer, samt markera annonser du sökt eller inte vill ha så du kan fokusera på nytt istället.',
  features: [
    { title: 'Din egen plats', text: 'Flytta kartans centrum till ditt jobb, barnens skola eller en vän du gärna bor nära.' },
    { title: 'Notifikationer', text: 'Spara dina filtreringar och få notiser via mejl.' },
    { title: 'Sökt och Sålla', text: 'Markera annonser du sökt (blå) eller inte vill ha (grå), så du kan fokusera på nytt och se hur många du sökt.' },
  ],
};

export const SIGN_IN_LABELS = {
  email: 'E-post',
  submit: 'Skicka inloggningslänk',
  sent: 'Kolla din inkorg: klicka på länken i mejlet så är du inloggad.',
  invalid: 'Skriv en giltig e-postadress.',
  google: 'Fortsätt med Google',
  or: 'eller med e-post',
};

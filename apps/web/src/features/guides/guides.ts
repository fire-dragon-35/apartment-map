import type { ArticleSection } from '../shell/Article.tsx';

/**
 * The guides: one question each, answered with facts that hold without EnkelLGH, then where the map helps. Every
 * number names its source and month; check them when `checked` gets old.
 */
export interface Guide { title: string; lead: string; checked: string; sections: ArticleSection[]; sources: { label: string; href: string }[] }

export const HYRESRATT: Guide = {
  title: 'Så får du hyresrätt i Stockholm snabbt',
  lead: 'Via kön tar det länge: den som fick en lägenhet genom Bostadsförmedlingen i oktober 2026 hade i snitt stått i kö i 8,9 år. Snabbare går det hos hyresvärdar utan kö, i nyproduktion och genom att svara först på nya annonser.',
  checked: 'december 2026',
  sections: [
    { id: 'ko', title: 'Ställ dig i kön i dag', body: [
      'Kötiden räknas från dagen du registrerar dig hos Bostadsförmedlingen, så varje dag du väntar läggs på slutet. Du kan registrera dig från 18 år och avgiften är 200 kr om året.',
      'Betala avgiften i tid. Kommer ingen betalning efter andra påminnelsen avslutas medlemskapet och hela kötiden försvinner.',
    ] },
    { id: 'utan-ko', title: 'Sök där det inte är kö', body: [
      'Många hyresvärdar annonserar på HomeQ, Qasa och Samtrygg i stället för, eller utöver, Bostadsförmedlingen. Där väljer hyresvärden bland dem som anmäler intresse, så kötid spelar mindre roll än att du är tidigt ute och har en komplett profil.',
      'Ha intyg om inkomst och anställning och en referens från din förra hyresvärd redo, så kan du svara samma dag som annonsen kommer.',
    ] },
    { id: 'nyproduktion', title: 'Välj nyproduktion', body: [
      'Efterfrågan på nybyggda hyresrätter var betydligt lägre än på äldre under 2025, enligt Bostadsförmedlingens årsberättelse, och kötiden till dem är därför kortare. Hyran är oftast högre.',
    ] },
    { id: 'forst', title: 'Var först på nya annonser', body: [
      'Utan kö har den som svarar tidigt ett försprång: många annonser stängs när hyresvärden har fått nog med intresse. EnkelLGH hämtar annonserna från alla sajterna varje morgon och visar dem på en karta, med restid och pris per kvadratmeter, så du ser allt nytt på ett ställe. Med Plus får du ett mejl när en ny annons passar din sökning.',
    ] },
    { id: 'andrahand', title: 'Andrahand som mellanlandning', body: [
      'Ett andrahandskontrakt ger tak över huvudet medan kötiden växer. Fråga om hyresvärden har godkänt uthyrningen: utan godkännande kan förstahandshyresgästen förlora kontraktet, och du bostaden.',
      'Betala aldrig för ett förstahandskontrakt. Att köpa eller sälja ett kontrakt är olagligt för båda parter.',
    ] },
  ],
  sources: [
    { label: 'Bostadsförmedlingen: oktober 2026 i korthet', href: 'https://via.tt.se/pressmeddelande/4626409/oktober-2026-i-korthet-1-695-formedlade-bostader?publisherId=3235730' },
    { label: 'Bostadsförmedlingen: årsavgiften', href: 'https://bostad.stockholm.se/english/pay-the-annual-fee' },
    { label: 'Bostadsförmedlingens årsberättelse 2025', href: 'https://bostad.stockholm.se/globalassets/broschyrer/ab2025/bostadsformedlingens-arsberattelse_2025.pdf' },
  ],
};

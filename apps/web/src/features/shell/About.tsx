import { Stack } from '@frame/core';
import { JsonLd } from '@frame/site';
import { Heading, Text } from '@frame/ui';
import { SOURCES, SOURCE_NAMES } from '@lk/shared';
import { DataSources } from '../data/DataSources.tsx';
import { CONTACT, PRIVACY, TERMS, type LegalDoc } from '../legal/texts.ts';
import { PLAN } from '../plus/plan.ts';
import { Article, type ArticleSection } from './Article.tsx';
import { ContentPage } from './ContentPage.tsx';

const names = SOURCES.map(s => SOURCE_NAMES[s]);
const SOURCE_LIST = `${names.slice(0, -1).join(', ')} och ${names.at(-1)}`;

const LEAD = `EnkelLGH samlar hyresannonser från ${SOURCE_LIST} på en karta över Stockholm, med restid och pris per kvadratmeter för varje lägenhet.`;

/** How the map's three numbers come about. Each fact here only: the FAQ below does not repeat them. */
const HOW: ArticleSection[] = [
  { id: 'annonser', title: 'Annonserna', body: [
    'Vi hämtar annonserna från sajterna varje morgon och sparar det som behövs för att jämföra: läge, hyra, storlek, rum och datum. Tryck på källans namn i en annons för originalet.',
    'Inlägg från Facebookgrupper läses med AI. Där är läget områdets mitt, inte adressen.',
  ] },
  { id: 'restid', title: 'Restiden', body: [
    'Kollektivtrafik och gång, dörr till dörr, med avgång mellan 07.30 och 08.00 en vardag och väntetiden inräknad. Den räknas om varje natt ur SL:s tidtabell, till centrum (T-Centralen) eller med Plus till en plats du väljer.',
  ] },
  { id: 'pris', title: 'Pris per kvadratmeter', body: [
    'Månadshyran delad med ytan. Färgen på kartan går från grönt för låg kr/m² till rött för hög, i steg om 100 kr.',
  ] },
];

/** The doubts people have before they use it or pay. Each answer starts with the answer. */
const FAQ = [
  { question: 'Är EnkelLGH gratis?', answer: `Ja. Kartan, filtren och restiden till centrum är gratis och kräver inget konto. Plus kostar ${PLAN.price} ${PLAN.unit} och lägger till restid från din egen plats, sparad sökning med mejl om nya annonser, anteckningar och markeringar.` },
  { question: 'Hur ansöker jag om en lägenhet?', answer: 'Hos källan. Tryck på källans namn i annonsen så kommer du till originalet. Vi är inte hyresvärd eller förmedlare och ser inte din ansökan.' },
  { question: 'Finns annonsen kvar?', answer: 'Inte säkert. En annons som tas bort under dagen syns hos oss till nästa morgons hämtning, så kontrollera alltid hos källan.' },
  { question: 'Varför skiljer sig restiden från SL-appen?', answer: 'Vi räknar en vanlig morgonresa med väntetid, SL-appen den snabbaste avgången just då. Vår siffra är därför oftast några minuter längre.' },
  { question: 'Hur avslutar jag Plus?', answer: 'Under Konto, "Hantera abonnemang". Plus gäller perioden ut och inget mer dras.' },
];

/** For the sites and landlords whose listings the map shows: what we take, what we send back, how to opt out. */
const FOR_SOURCES: ArticleSection = { id: 'kallor', title: 'För annonssajter och hyresvärdar', body: [
  'EnkelLGH är en söktjänst som hjälper bostadssökande att hitta era annonser. Varje annons på kartan länkar till originalet hos er, och ansökan görs alltid där.',
  'Vi visar bara faktauppgifter för att jämföra: läge, hyra, storlek, antal rum och datum. Vi kopierar inga bilder eller annonstexter, och en annons som tas bort hos er försvinner från kartan vid nästa hämtning.',
  `Vill ni att vi slutar visa era annonser, eller vill ni samarbeta? Mejla ${CONTACT}, så tar vi bort dem utan dröjsmål.`,
] };

/** A legal text in full, as a section of this page: no separate page, nothing hidden behind a link. */
function Legal({ id, doc }: { id: string; doc: LegalDoc }) {
  return (
    <Stack id={id} as="section" gap={4}>
      <Article sections={[{ title: doc.title, note: `Senast ändrad ${doc.updated}`, body: [doc.intro] }]} level={2} />
      <Article sections={doc.sections} level={3} />
    </Stack>
  );
}

/** Om tjänsten: how it works, the data, questions, contact and the legal texts, one section each (`/om#fragor`, …). */
export function About() {
  return (
    <ContentPage title="Så fungerar EnkelLGH" lead={LEAD}>
      <Article sections={HOW} />
      <div id="data"><DataSources /></div>
      <Stack id="fragor" as="section" gap={4}>
        <Heading level={2}>Vanliga frågor</Heading>
        {FAQ.map(f => (
          <Stack key={f.question} gap={1}>
            <Heading level={3}>{f.question}</Heading>
            <Text as="p" size="md" tone="secondary">{f.answer}</Text>
          </Stack>
        ))}
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({
          '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }} />
      </Stack>
      <Article sections={[FOR_SOURCES]} />
      <Article sections={[{ id: 'kontakt', title: 'Kontakt', body: [`Mejla ${CONTACT} om en annons är fel eller ska bort, eller om du har en fråga.`] }]} />
      <Legal id="integritet" doc={PRIVACY} />
      <Legal id="villkor" doc={TERMS} />
    </ContentPage>
  );
}

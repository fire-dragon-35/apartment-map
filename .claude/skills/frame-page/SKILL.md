---
name: frame-page
description: How to build or change a page in a Frame app by placing Frame bricks, with planning on an expensive model and building on a cheaper one. Use for any new page, section, landing page or redesign.
---

# Building a page from Frame bricks

1. **Plan** (`frame-planner`, Opus): the page's job, its blocks in order with each block's job, every string of copy,
   the `Seo` values and the steps. Skip only for a change to one block.
2. **Content file**: the copy goes in one file per page (`content.ts` next to the page) as plain data:

   ```ts
   export const home = {
     seo: { title: 'Rental listings in Stockholm on one map', description: '…' },
     hero: { title: '…', lead: '…', points: ['…'] },
     faq: [{ question: '…', answer: '…' }],
   };
   ```

   Facts shared by several pages (prices, sources, numbers) live in one shared content file and are imported.

3. **The page is a list of bricks** reading from that data, and nothing else:

   ```tsx
   export function HomePage() {
     return (
       <>
         <Seo siteName="Acme" {...home.seo} />
         <Hero {...home.hero} actions={<ButtonLink href="/map">Open the map</ButtonLink>} />
         <Steps title={home.steps.title} items={home.steps.items} />
         <Faq title="Questions" items={home.faq} />
         <CallToAction {...home.cta} />
       </>
     );
   }
   ```

   No wrapper `div`s for spacing (`Section` owns it), no CSS Module for the page, no type styles.

4. **Build** (`frame-builder`, Sonnet), step by step from the plan.
5. **Look**: typecheck, lint, then the page at 375 px and 1280 px. No tests.
6. **Review** (`frame-reviewer`), then report.

If a block needs a prop that does not exist, or a page needs a layout no brick gives, stop: propose the brick to
Frame (name, props, why, which other pages need it) instead of building it into the page.

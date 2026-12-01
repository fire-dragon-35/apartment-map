# Building an app with lego-frame 🌴

These rules come from lego-frame, Frame for short (`@frame/kit`, copied in by `frame sync`). The app's own CLAUDE.md or AGENTS.md adds
what is specific to the app and wins where the two disagree.

## The idea

An app is a board and Frame's components are the bricks. A page is a short list of blocks with content in them: no
layout of its own, no type sizes, no colours, no spacing values. When a page needs something no brick does, the fix
is a new brick in Frame (proposed, approved, then used everywhere), never a one-off in the page.

## Workflow

Plan with the expensive model, build with the cheaper one, verify by looking, not by testing.

1. **Small change** (a text, one prop, one component): do it directly.
2. **Anything bigger** (a page, a feature, a redesign, several files): first hand it to the `frame-planner` agent
   (Opus). It reads the code and returns a plan: the blocks per page in order, the files to touch, the copy written
   out in full, and what is unclear. Show the plan to the owner when it changes behaviour or design.
3. **Build**: hand the plan to the `frame-builder` agent (Sonnet), one plan step per call when steps are independent.
   It follows the plan and does not redesign.
4. **Lookups** ("which component", "where is X", "what does this token do"): the `frame-scout` agent (Haiku).
5. **Bulk copy** (FAQ, explainer pages, glossary, page descriptions): the `frame-copywriter` agent (Sonnet) with the
   `frame-content` skill.
6. **Verify**: `typecheck` and `lint` (the lint is the lock below), then open the page at 375 px and 1280 px and
   look. Do not run or write tests as part of building; the few contract tests run in CI. Write a test only when the
   owner asks for one.
7. **Before finishing**: the `frame-reviewer` agent (Sonnet) checks the diff against these rules and the content
   rules. Fix what it finds, then report in a few lines: what changed, what you looked at, what you were unsure of.

## The lock

`@frame/kit/eslint` (`frameApp()`) fails the lint on raw `h1`–`h6`, `p`, `button`, `input`, `select`, `textarea`,
`dialog`, `table`, `header`, `footer`, `nav`, `section` and on any `style` attribute in app components. `frame
lint-css` fails on colour, type, spacing and radius literals in CSS Modules. Both name the brick to use instead. A
wrapper around a third-party widget (a map, a chart) may be listed in `allow`; it still gets no inline styles.

## Which brick for what

| You need                                 | Brick                                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| page frame, header, content              | `AppShell` (`navigation`, `footer`) › `Container` › `Page` (`Page.Header`, `Page.Content`)                          |
| items in a row or column, gaps, wrapping | `Stack` (`direction`, `gap`, `align`, `wrap`, `as`)                                                                 |
| columns that change per breakpoint       | `Grid` + `Grid.Item span={{ base, md }}`                                                                            |
| a bordered box                           | `Panel` (`flush` for a map or a list)                                                                               |
| any text                                 | `Text` (`size`, `tone`, `align`)                                                                                    |
| any heading                              | `Heading level="display" \| 1 \| 2 \| 3`                                                                            |
| benefits with check marks                | `CheckList`                                                                                                         |
| status, tag, a colour from data          | `Badge` (`tone="custom"` for data colours)                                                                          |
| tappable row in a list                   | `ListItem` inside `Panel flush`                                                                                     |
| form control                             | `Field` + `Input` / `Select`; `Checkbox`; `Slider`                                                                  |
| action / link that looks like one        | `Button` / `ButtonLink`                                                                                             |
| modal                                    | `Dialog`                                                                                                            |
| top bar / footer                         | `Navbar` / `Footer` (`@frame/site`)                                                                                 |
| landing page                             | `Hero`, then `Section`s: `Stats`, `Steps`, `FeatureGrid`, `ChipList`, `MediaCard`, `Pricing`, `Faq`, `CallToAction` |
| title, description, share card per page  | `Seo` (one per route); `JsonLd` for other structured data                                                           |
| sign in, paid features                   | `FrameProvider`, `SignInForm`, `RequireAuth`, `Paywall`, `CheckoutButton` (`@frame/supabase`)                       |

Nothing fits: write an app component with a CSS Module of tokens, say so in the report, and propose the brick to
Frame if a second page would need it.

## Content and search

Every page and every section has one job, written down before its copy (`frame-content` skill). Every route has a
`Seo` with its own title and description, one `Heading level={1}`, and headings that read as an outline
(`frame-seo` skill). Copy lives in one content file per page or feature, as data the blocks render, not inline in
JSX, so one fact is written once and reused.

## Code

- Small, plain, object-oriented where state and behaviour belong together; no speculative abstractions.
- Delete code you replace. No new dependencies, documents or tests unless asked.
- Find the root cause; no local patches for a structural problem.

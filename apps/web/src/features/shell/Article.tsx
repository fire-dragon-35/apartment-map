import { Stack } from '@frame/core';
import { Heading, Text } from '@frame/ui';

/** A text section of a content page: a heading and paragraphs. The one shape for guides, Om tjänsten and the legal texts. */
export interface ArticleSection { id?: string; title: string; body: string[]; note?: string }

/** One section per `ArticleSection` (h2, or h3 inside a section that has its own h2), so the headings read as the page's outline. */
export function Article({ sections, level = 2 }: { sections: ArticleSection[]; level?: 2 | 3 }) {
  return (
    <>
      {sections.map(s => (
        <Stack key={s.title} id={s.id} as={level === 2 ? 'section' : 'div'} gap={2}>
          <Stack gap={1}>
            <Heading level={level}>{s.title}</Heading>
            {s.note && <Text size="xs" tone="muted">{s.note}</Text>}
          </Stack>
          {s.body.map(p => <Text as="p" size="md" tone="secondary" key={p}>{p}</Text>)}
        </Stack>
      ))}
    </>
  );
}

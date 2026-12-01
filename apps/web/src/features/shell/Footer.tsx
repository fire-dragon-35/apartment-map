import { Footer as FrameFooter } from '@frame/site';
import { ROUTES, section } from '../../app/useRoute.ts';
import { CONTACT } from '../legal/texts.ts';
import { BRAND, Logo, TAGLINE } from './Logo.tsx';
import styles from './Footer.module.css';

/** Every link goes to a page in the navbar, or to a section of one (Om tjänsten holds questions, contact, data and legal). */
const COLUMNS = [
  { title: 'Tjänsten', links: [{ label: 'Karta', href: ROUTES.karta }, { label: 'Områden', href: ROUTES.stockholm }, { label: 'Plus', href: ROUTES.plus }, { label: 'Hyresrätt snabbt', href: ROUTES['hyresratt-stockholm'] }, { label: 'Om tjänsten', href: ROUTES.om }, { label: 'Datakällor', href: section('om', 'data') }] },
  { title: 'Hjälp', links: [{ label: 'Vanliga frågor', href: section('om', 'fragor') }, { label: 'Kontakt', href: section('om', 'kontakt') }, { label: 'Konto', href: ROUTES.konto }] },
  { title: 'Juridiskt', links: [{ label: 'Integritetspolicy', href: section('om', 'integritet') }, { label: 'Villkor', href: section('om', 'villkor') }] },
];

export function Footer() {
  return (
    <FrameFooter size="narrow" tone="dark" brand={<Logo tone="ink" />} columns={COLUMNS}
      tagline={<>{TAGLINE}<br /><a className={styles.mail} href={`mailto:${CONTACT}`}>{CONTACT}</a></>}
      legal={<span className={styles.legal}>{`© 2026 ${BRAND}. Annonserna tillhör respektive källa.`}</span>} />
  );
}

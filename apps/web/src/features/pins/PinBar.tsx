import { Stack } from '@frame/core';
import { Button, ButtonLink, Checkbox, Text } from '@frame/ui';
import { ROUTES } from '../../app/useRoute.ts';
import { ToolMenu } from '../filters/ToolMenu.tsx';
import { isDefault, type Pin } from './usePins.ts';
import styles from './PinBar.module.css';

interface Props {
  pins: Pin[];
  canEdit: boolean;
  onReset: () => void;
  placing: boolean;
  onPlacing: (on: boolean) => void;
  alerts: boolean;
  onSave: (alerts: boolean) => void;
  saved: boolean;
  error: string | null;
}

/** Without Plus a tool's panel says what it would do, and links to Plus: the free map shows what Plus adds. */
function Upsell({ children }: { children: string }) {
  return (
    <Stack gap={3} align="start">
      <Text as="p" size="sm" tone="secondary">{children}</Text>
      <ButtonLink href={ROUTES.plus}>Läs om Plus</ButtonLink>
    </Stack>
  );
}

/**
 * In the header toolbar, after Filter: Centrum (where restid is measured to) and Bevaka (the saved search and its
 * morning email), both toolbar menus like Filter. Everything but centrum is paid (CORE.md); without Plus the menus
 * open to say so.
 */
export function PinBar({ pins, canEdit, onReset, placing, onPlacing, alerts, onSave, saved, error }: Props) {
  const moved = !isDefault(pins);
  return (
    <>
      <ToolMenu icon="centrum" label="Centrum" active={moved || placing}>{close => !canEdit
        ? <Upsell>Restiden räknas till T-Centralen. Med Plus väljer du själv var den räknas till, till exempel jobbet eller skolan.</Upsell>
        : (
          <Stack gap={3} align="start">
            <Text as="p" size="sm" tone="secondary">{moved ? 'Restiden räknas till din plats.' : 'Restiden räknas till T-Centralen.'}</Text>
            <Stack direction="row" gap={2} wrap>
              <Button variant="secondary" onClick={() => { onPlacing(true); close(); }}>Flytta centrum</Button>
              {moved && <Button variant="ghost" onClick={() => { onReset(); close(); }}>Tillbaka till T-Centralen</Button>}
            </Stack>
          </Stack>
        )}
      </ToolMenu>
      <ToolMenu icon="bevaka" label="Bevaka" active={alerts}>{() => !canEdit
        ? <Upsell>Spara din sökning och få ett mejl varje morgon med de nya annonser som passar. Ingår i Plus.</Upsell>
        : (
          <Stack gap={3} align="start">
            <Text as="p" size="sm" tone="secondary">
              {saved ? 'Din sökning är sparad. Ändrar du filtren, spara igen.' : 'Spara filtren du har nu, så kan du få nya träffar mejlade.'}
            </Text>
            <Button variant="secondary" onClick={() => onSave(alerts)}>{saved ? 'Spara nuvarande filter' : 'Spara sökning'}</Button>
            <Checkbox label="Mejla mig nya träffar varje morgon" checked={alerts} onChange={e => onSave(e.target.checked)} />
          </Stack>
        )}
      </ToolMenu>
      {placing && (
        <div className={styles.row}>
          <Text size="xs" role="status">Dra centrum eller tryck på kartan där det ska ligga.</Text>
          <Button variant="ghost" onClick={() => onPlacing(false)}>Avbryt</Button>
        </div>
      )}
      {error && <div className={styles.row}><Text size="xs" tone="muted" role="alert">{error}</Text></div>}
    </>
  );
}

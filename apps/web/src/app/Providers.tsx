import { FrameProvider } from '@frame/supabase';
import { ThemeProvider } from '@frame/themes';
import { StrictMode, type ReactNode } from 'react';
import { appTheme } from './theme.ts';

/** What wraps every page, in the browser (main.tsx) and in the build's render (prerender.tsx): the same tree, so React can take over the built HTML. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <StrictMode>
      <ThemeProvider theme={appTheme}>
        <FrameProvider>{children}</FrameProvider>
      </ThemeProvider>
    </StrictMode>
  );
}

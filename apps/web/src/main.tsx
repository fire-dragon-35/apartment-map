import '@fontsource-variable/inter-tight';
import '@frame/core/styles.css';
import './app/global.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app/App.tsx';
import { Providers } from './app/Providers.tsx';
import { applyDomainTokens } from './app/theme.ts';
import { currentRoute } from './app/useRoute.ts';

applyDomainTokens();

const root = document.getElementById('root')!;
const app = <Providers><App /></Providers>;
// The build's HTML for this page (src/prerender.tsx) is taken over as it is, so it is not painted twice. Drawn anew
// instead: the map page (its HTML is a stand-in without the map), another page than the HTML's (an old #/ link), and
// an address with a query (Stripe's ?checkout=success changes the first render).
const built = root.dataset.route;
if (built && built === currentRoute() && built !== 'karta' && !location.search) hydrateRoot(root, app);
else createRoot(root).render(app);

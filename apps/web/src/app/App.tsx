import { MapPage } from './MapPage.tsx';
import { Site } from './Site.tsx';
import { useRoute } from './useRoute.ts';

/** The running app: the page from the URL, the map page included. */
export function App() {
  const route = useRoute();
  return <Site route={route} map={<MapPage />} />;
}

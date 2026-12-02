import { renderToString } from 'react-dom/server';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { routeObjects } from '../ui/routes';
import { Providers } from '../ui/Providers';
import { PrerenderData } from './Seo';
import snapshot from './catalogue.snapshot.json';
export { searchPages, SITE, structuredData, exercisePages, guideTopics } from './content';
function Routes() { return useRoutes(routeObjects); }
export async function render(path: string) {
  return renderToString(<PrerenderData.Provider value={snapshot}><Providers><MemoryRouter initialEntries={[path]}><Routes/></MemoryRouter></Providers></PrerenderData.Provider>);
}

import { createContext, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BRAND, getSearchPage, SITE, structuredData } from './content';

// Used only for build-time HTML. Runtime catalogue failures still show Retry;
// this is not a fallback for API data or game configurations.
export const PrerenderData = createContext<Record<string, unknown>>({});
export function usePrerenderData<T>(key: string) { return (useContext(PrerenderData)[key] as T | undefined) ?? null; }
export function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = getSearchPage(pathname);
    document.title = page?.title ?? `Practice | ${BRAND}`;
    function meta(key: string, value: string, property = false) {
      const attribute = property ? 'property' : 'name';
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.append(element); }
      element.content = value;
    }
    meta('description', page?.description ?? 'Independent pilot aptitude practice.');
    meta('robots', page ? 'index,follow' : 'noindex,follow');
    meta('og:title', document.title, true); meta('og:description', page?.description ?? '', true);
    meta('og:url', `${SITE}${page?.path ?? pathname}`, true); meta('og:site_name', BRAND, true); meta('og:type', 'website', true);
    meta('twitter:card', 'summary'); meta('twitter:title', document.title); meta('twitter:description', page?.description ?? '');
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!page) canonical?.remove();
    else { if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); } canonical.href = `${SITE}${page.path}`; }
    document.getElementById('search-structured-data')?.remove();
    if (page) { const script = document.createElement('script'); script.id = 'search-structured-data'; script.type = 'application/ld+json'; script.textContent = JSON.stringify(structuredData(page)); document.head.append(script); }
  }, [pathname]);
  return null;
}

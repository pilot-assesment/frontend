import { useEffect, useState } from 'react';
import type { DependencyList, ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { en } from '../i18n/en';
import { isDemo } from '../services/catalogue';
import { Seo } from '../seo/Seo';

export function Icon({ name = 'arrow', size = 24 }: { name?: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'plane' ? <><path d="m3 9 18-6-6 18-4-8-8-4Z"/><path d="m11 13 10-10"/></> : name === 'balance' ? <><path d="m3 13 18 3M12 15l-3 6h6l-3-6Z"/><circle cx="13" cy="8" r="3"/></> : name === 'focus' ? <><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="4"/></> : name === 'reverse' ? <><path d="M4 8h15l-4-4m5 12H5l4 4M19 8l-4 4M5 16l4-4"/></> : name === 'layers' ? <><path d="m12 3 10 5-10 5L2 8l10-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></> : name === 'clock' ? <><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></> : name === 'keyboard' ? <><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M7 15h10"/></> : name === 'back' ? <><path d="M20 12H4m6-6-6 6 6 6"/></> : name === 'check' ? <path d="m5 12 4 4L19 6"/> : name === 'pause' ? <><path d="M8 5v14M16 5v14"/></> : <><path d="M4 12h16m-6-6 6 6-6 6"/></>}
  </svg>;
}

export function Layout() {
  const location = useLocation();
  const playing = location.pathname.endsWith('/play');
  useEffect(() => { window.scrollTo({ top: 0 }); }, [location.pathname]);
  return <div className={`app-shell ${playing ? 'play-shell' : ''}`}>
    <Seo/>
    <a className="skip-link" href="#main">{en.skipToContent}</a>
    {location.pathname !== '/' && <header className="site-header"><Link to="/" className="wordmark" aria-label={`${en.brand} ${en.home}`}>{en.brand}</Link></header>}
    {isDemo && <div className="demo-banner" title={en.demoDetail}>{en.demo}</div>}
    <main id="main" tabIndex={-1}><Outlet/></main>
    {!playing && <footer className="site-footer"><Link to="/privacy">{en.privacy}</Link></footer>}
  </div>;
}

export function AdSlot({ size = 'wide' }: { size?: 'wide' | 'small' }) {
  return <aside className={`ad-slot ad-${size}`} aria-label={en.ad}><span>{en.ad}</span></aside>;
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  const destination = [...items].reverse().find(item => item.to)?.to ?? '/';
  return <nav className="breadcrumb" aria-label={en.breadcrumb}><Link className="button back-button" to={destination}><Icon name="back" size={17}/>{en.back}</Link></nav>;
}

export function useLoad<T>(loader: () => Promise<T>, dependencies: DependencyList, initialData: T | null = null) {
  const [value, setValue] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: initialData, error: null, loading: initialData === null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setValue({ data: null, error: null, loading: true });
    loader().then(data => { if (live) setValue({ data, error: null, loading: false }); }).catch(error => { if (live) setValue({ data: null, error: error instanceof Error ? error.message : en.apiError, loading: false }); });
    return () => { live = false; };
    // The caller supplies the resource identity explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, attempt]);
  return { ...value, retry: () => setAttempt(value => value + 1) };
}

export function LoadState({ loading, error, retry, children }: { loading: boolean; error: string | null; retry: () => void; children: ReactNode }) {
  if (loading) return <div className="load-state" role="status"><span className="loading-dots">···</span><p>{en.loading}</p></div>;
  if (error) return <div className="notice-panel error-panel" role="alert"><Icon name="focus" size={32}/><h2>{en.apiError}</h2><p>{en.apiErrorBody}</p><small>{error}</small><button className="button" onClick={retry}>{en.retry}<Icon/></button></div>;
  return <>{children}</>;
}

export function Key({ children }: { children: ReactNode }) { return <kbd>{children}</kbd>; }
export function timeLabel(seconds: number) { const value = Math.max(0, Math.ceil(seconds)); return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`; }
export function NotFound() { return <div className="page narrow notice-panel"><Icon name="plane" size={48}/><p className="eyebrow">404</p><h1>{en.notFound}</h1><p>{en.notFoundText}</p><Link className="button" to="/">{en.goHome}<Icon/></Link></div>; }

// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { Seo } from './Seo';
afterEach(()=>{vi.unstubAllGlobals(); document.head.innerHTML='';});
it('updates metadata across SPA navigation and removes indexable metadata on session pages', async()=>{
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
  document.head.innerHTML='<title>Old title</title><link rel="canonical" href="https://freepilottest.com/"/><meta name="description" content="old"/>';
  const container=document.createElement('div'); document.body.append(container); const root=createRoot(container);
  const router=createMemoryRouter([{path:'*',element:<Seo/>}],{initialEntries:['/']});
  try {
    await act(async()=>root.render(<RouterProvider router={router}/>));
    await act(async()=>{await router.navigate('/wapa/stages/4/interview-questions?utm_source=test');});
    expect(document.title).toContain('48 interview questions');
    expect(document.querySelectorAll('link[rel=canonical]')).toHaveLength(1);
    expect(document.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe('https://freepilottest.com/wapa/stages/4/interview-questions');
    expect(document.querySelectorAll('meta[name=description]')).toHaveLength(1);
    expect(document.querySelector('meta[name=robots]')?.getAttribute('content')).toBe('index,follow');
    await act(async()=>{await router.navigate('/wapa/stages/1/hand-eye/normal/results');});
    expect(document.querySelector('meta[name=robots]')?.getAttribute('content')).toBe('noindex,follow');
    expect(document.querySelector('link[rel=canonical]')).toBeNull();
    expect(document.querySelector('#search-structured-data')).toBeNull();
  } finally { await act(async()=>root.unmount()); container.remove(); }
});

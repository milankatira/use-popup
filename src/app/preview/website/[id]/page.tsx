'use client';

import { createElement, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

const WIDGET_TAG = 'use-popup-widget';
const WIDGET_SCRIPT = 'https://use-popup-widgets.vercel.app/widget.umd.js';

/** Loads the widget script once per tab, because running it twice throws. Returns true when it fails. */
function useWidgetScript(attempt: number) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (customElements.get(WIDGET_TAG)) return;

    let script = document.querySelector<HTMLScriptElement>(`script[src="${WIDGET_SCRIPT}"]`);
    if (!script) {
      const created = document.createElement('script');
      created.src = WIDGET_SCRIPT;
      created.async = true;
      // A failed script never loads again, so take it out even if this page has closed.
      created.onerror = () => created.remove();
      script = created;
      document.body.appendChild(script);
    }

    const current = script;
    const onError = () => setFailed(true);
    current.addEventListener('error', onError);
    return () => current.removeEventListener('error', onError);
  }, [attempt]);

  return failed;
}

/** The widget puts its own "dark" class on <html>. This puts the chosen theme back. */
function useKeepTheme() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme !== 'light' && resolvedTheme !== 'dark') return;
    const root = document.documentElement;
    const restore = () => {
      if (root.classList.contains(resolvedTheme)) return;
      root.classList.remove('light', 'dark');
      root.classList.add(resolvedTheme);
    };
    restore();
    const observer = new MutationObserver(restore);
    observer.observe(root, { attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [resolvedTheme]);
}

/** Stands in for the customer's website. */
function SamplePage() {
  return (
    <div aria-hidden className="mx-auto max-w-[960px] px-5 py-8 sm:px-8">
      <div className="flex items-center justify-between">
        <div className="h-6 w-28 rounded-md bg-raised" />
        <div className="hidden gap-6 sm:flex">
          {[0, 1, 2].map((item) => <div key={item} className="h-3 w-16 rounded-full bg-raised" />)}
        </div>
      </div>
      <div className="mt-16 space-y-4">
        <div className="h-9 w-4/5 max-w-[480px] rounded-lg bg-raised" />
        <div className="h-9 w-3/5 max-w-[340px] rounded-lg bg-raised" />
        <div className="h-3 w-full max-w-[420px] rounded-full bg-raised" />
        <div className="h-3 w-4/5 max-w-[360px] rounded-full bg-raised" />
        <div className="!mt-8 h-11 w-36 rounded-lg bg-raised" />
      </div>
      <div className="mt-16 h-56 rounded-2xl bg-raised" />
      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="space-y-3 rounded-2xl border border-rule p-5">
            <div className="h-24 rounded-lg bg-raised" />
            <div className="h-3 w-3/4 rounded-full bg-raised" />
            <div className="h-3 w-1/2 rounded-full bg-raised" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState(0);
  const failed = useWidgetScript(attempt);
  useKeepTheme();

  return (
    <div className="flex h-dvh flex-col bg-page text-copy">
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 border-b border-rule bg-surface px-3 py-1.5 sm:px-5">
        <Button variant="ghost" className="px-3" asChild>
          <Link href={`/website/${id}`}><ArrowLeft aria-hidden />Back to website</Link>
        </Button>
        <h1 className="rounded-full border border-rule bg-raised px-3 py-1 text-[13px] font-medium">Preview</h1>
        <p className="px-3 pb-1.5 text-[13px] leading-5 text-quiet sm:ml-auto sm:px-0 sm:pb-0">Popups follow your saved timing.</p>
      </header>

      <main className="flex min-h-0 flex-1 flex-col p-3 sm:p-5">
        {failed && (
          <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-surface px-4 py-3 text-sm">
            <p>The popups could not load. Check your connection, or turn off your ad blocker for this page.</p>
            <Button variant="outline" onClick={() => setAttempt(attempt + 1)}>Try again</Button>
          </div>
        )}
        <p className="mb-3 text-sm text-quiet">This is a sample page, not your real website. If nothing appears, check that you have added a popup.</p>
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-rule bg-surface">
          <div tabIndex={0} role="region" aria-label="Sample page" className="h-full overflow-y-auto rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-flame">
            <SamplePage />
          </div>
          {/* The transform keeps the widget's fixed popups inside this frame, clear of the top bar. */}
          <div className="pointer-events-none absolute inset-0 [transform:translateZ(0)]">
            {createElement(WIDGET_TAG, { key: id, 'project-id': id })}
          </div>
        </div>
      </main>
    </div>
  );
}

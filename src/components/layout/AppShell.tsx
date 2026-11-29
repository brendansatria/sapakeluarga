import type { ReactNode } from 'react';
import { GlobalTopBar } from './GlobalTopBar';

/**
 * Content-Fitted AppShell:
 * Deliberately avoids forced `h-full` / `h-screen` vertical stretching on content containers
 * so cards and media keep crisp proportions on both classroom projectors and mobile browsers.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-clip text-ink-900">
      <GlobalTopBar />
      <main className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
        {children}
      </main>
    </div>
  );
}

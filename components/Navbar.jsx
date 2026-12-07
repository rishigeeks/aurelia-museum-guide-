'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTourStore } from '@/store/useTourStore';
import { useAccessibility } from '@/context/AccessibilityContext';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/scan', label: 'Camera Scan' },
  { href: '/exhibits', label: 'Exhibits' },
  { href: '/tour', label: 'My Tour' },
  { href: '/curator', label: 'Curator' },
];

export default function Navbar() {
  const pathname = usePathname();
  const bookmarkedCount = useTourStore((state) => state.bookmarkedIds.length);
  const { largeText, toggleLargeText } = useAccessibility();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-800 bg-stone-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-amber-400">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-sm font-bold text-amber-300 ring-1 ring-amber-500/30">
            AG
          </span>
          <span className="text-base tracking-tight text-stone-100">
            Aurelia Guide
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1 sm:gap-2">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber-500 text-stone-950'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                {link.label}
                {link.href === '/tour' && bookmarkedCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-stone-900 px-1.5 py-0.5 text-xs text-amber-300">
                    {bookmarkedCount}
                  </span>
                )}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={toggleLargeText}
            title="Toggle accessible text size"
            className="ml-1 rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-medium text-stone-300 hover:border-amber-500/50 hover:text-amber-300"
          >
            {largeText ? 'A-' : 'A+'}
          </button>
        </nav>
      </div>
    </header>
  );
}

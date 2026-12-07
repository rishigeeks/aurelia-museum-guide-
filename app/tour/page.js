'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ExhibitCard from '@/components/ExhibitCard';
import { useTourStore } from '@/store/useTourStore';

export default function MyTourPage() {
  const bookmarkedIds = useTourStore((state) => state.bookmarkedIds);
  const visitedIds = useTourStore((state) => state.visitedIds);
  const clearTour = useTourStore((state) => state.clearTour);

  const [exhibits, setExhibits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Client-side data fetching using Fetch API with loading/error states (INT252 Unit V)
  useEffect(() => {
    let active = true;

    async function loadExhibits() {
      try {
        const res = await fetch('/api/exhibits');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load exhibits');
        if (active) setExhibits(data.exhibits || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadExhibits();
    return () => {
      active = false;
    };
  }, []);

  const savedExhibits = exhibits.filter((item) => bookmarkedIds.includes(item.id));
  const progressPercent =
    exhibits.length > 0 ? Math.round((visitedIds.length / exhibits.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Zustand Global State
          </p>
          <h1 className="text-3xl font-bold text-stone-100">My Museum Tour</h1>
          <p className="text-sm text-stone-400">
            Track exhibits you have scanned or visited and manage your saved list.
          </p>
        </div>

        {(bookmarkedIds.length > 0 || visitedIds.length > 0) && (
          <button
            type="button"
            onClick={clearTour}
            className="rounded-xl border border-stone-700 px-4 py-2 text-xs font-medium text-stone-300 hover:border-rose-500/50 hover:text-rose-300"
          >
            Reset Tour Progress
          </button>
        )}
      </div>

      {/* Tour Progress Summary */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/80 p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-stone-200">
            Exhibits Visited: {visitedIds.length} of {exhibits.length || 5}
          </span>
          <span className="font-semibold text-amber-400">{progressPercent}%</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-800">
          <div
            className="h-full rounded-full bg-amber-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {loading && <p className="text-sm text-stone-400">Loading your saved exhibits...</p>}
      {error && <p className="text-sm text-rose-400">{error}</p>}

      {!loading && !error && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-stone-100">
            Saved Bookmarks ({savedExhibits.length})
          </h2>

          {savedExhibits.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-700 p-8 text-center">
              <p className="text-sm text-stone-300">
                You have not bookmarked any exhibits yet.
              </p>
              <Link
                href="/exhibits"
                className="mt-4 inline-block rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950"
              >
                Explore Exhibits
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedExhibits.map((exhibit) => (
                <ExhibitCard key={exhibit.id} exhibit={exhibit} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

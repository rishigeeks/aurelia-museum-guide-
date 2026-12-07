'use client';

import { useCallback, useMemo, useState } from 'react';
import ExhibitCard from '@/components/ExhibitCard';
import { filterExhibits, getUniqueEras } from '@/lib/utils';

export default function ExhibitCatalogClient({ initialExhibits = [], initialEra = 'All', initialQuery = '' }) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedEra, setSelectedEra] = useState(initialEra);

  // Memoize unique era options and filtered results (INT252 Unit III: useMemo & useCallback)
  const eras = useMemo(() => getUniqueEras(initialExhibits), [initialExhibits]);

  const filteredExhibits = useMemo(
    () => filterExhibits(initialExhibits, searchQuery, selectedEra),
    [initialExhibits, searchQuery, selectedEra]
  );

  const handleReset = useCallback(() => {
    setSearchQuery('');
    setSelectedEra('All');
  }, []);

  return (
    <div className="space-y-6">
      {/* Search & Era Filter Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-800 bg-stone-900/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <label htmlFor="exhibit-search" className="sr-only">
            Search exhibits
          </label>
          <input
            id="exhibit-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by artifact name, origin, or code (EX-101)..."
            className="w-full rounded-xl border border-stone-700 bg-stone-950 px-4 py-2.5 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {eras.map((era) => (
            <button
              key={era}
              type="button"
              onClick={() => setSelectedEra(era)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                selectedEra === era
                  ? 'bg-amber-500 text-stone-950'
                  : 'border border-stone-700 text-stone-300 hover:border-stone-500'
              }`}
            >
              {era}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State vs Results Grid */}
      {filteredExhibits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-700 p-10 text-center">
          <p className="text-base font-medium text-stone-200">
            No supported exhibits match your filter.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-3 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredExhibits.map((exhibit) => (
            <ExhibitCard key={exhibit.id} exhibit={exhibit} />
          ))}
        </div>
      )}
    </div>
  );
}

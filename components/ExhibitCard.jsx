'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTourStore } from '@/store/useTourStore';

export default function ExhibitCard({ exhibit }) {
  const bookmarkedIds = useTourStore((state) => state.bookmarkedIds);
  const visitedIds = useTourStore((state) => state.visitedIds);
  const toggleBookmark = useTourStore((state) => state.toggleBookmark);

  const isBookmarked = bookmarkedIds.includes(exhibit.id);
  const isVisited = visitedIds.includes(exhibit.id);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/80 transition hover:border-amber-500/40">
      <div className="relative h-48 w-full bg-stone-950">
        <Image
          src={exhibit.image}
          alt={exhibit.title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-stone-950/85 px-2.5 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30">
            {exhibit.code}
          </span>
          {isVisited && (
            <span className="rounded-full bg-emerald-950/90 px-2.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
              Visited
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between text-xs text-stone-400">
          <span>{exhibit.era}</span>
          <span>{exhibit.year}</span>
        </div>

        <h3 className="text-lg font-semibold text-stone-100">{exhibit.title}</h3>
        <p className="mt-1.5 flex-1 text-sm text-stone-300">{exhibit.summary}</p>

        <p className="mt-3 text-xs text-stone-400">{exhibit.galleryRoom}</p>

        <div className="mt-4 flex items-center gap-2">
          <Link
            href={`/exhibits/${exhibit.id}`}
            className="flex-1 rounded-xl bg-amber-500 px-3 py-2 text-center text-sm font-semibold text-stone-950 transition hover:bg-amber-400"
          >
            Open Guide
          </Link>
          <button
            type="button"
            onClick={() => toggleBookmark(exhibit.id)}
            aria-label={isBookmarked ? 'Remove from My Tour' : 'Save to My Tour'}
            className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
              isBookmarked
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-stone-700 text-stone-300 hover:border-stone-500'
            }`}
          >
            {isBookmarked ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </article>
  );
}

import Link from 'next/link';
import ExhibitCard from '@/components/ExhibitCard';
import { getAllExhibits } from '@/lib/exhibitsStore';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const exhibits = await getAllExhibits();
  const featured = exhibits.slice(0, 3);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="rounded-3xl border border-stone-800 bg-gradient-to-br from-stone-900 via-stone-950 to-amber-950/30 p-8 sm:p-12">
        <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 ring-1 ring-amber-500/30">
          Smartphone Museum Companion
        </span>

        <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Point your camera at any supported exhibit to unlock its story.
        </h1>

        <p className="mt-4 max-w-2xl text-base text-stone-300 sm:text-lg">
          Explore historical explanations, spoken audio guides, timelines, and optional
          interactive 3D reconstructions right from your browser.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/scan"
            className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400"
          >
            Open Camera Scanner
          </Link>
          <Link
            href="/exhibits"
            className="rounded-xl border border-stone-700 px-6 py-3 text-sm font-semibold text-stone-100 transition hover:border-amber-500/50"
          >
            Browse All Exhibits ({exhibits.length})
          </Link>
        </div>
      </section>

      {/* Simple 3-Step Guide */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5">
          <span className="text-xs font-bold text-amber-400">STEP 01</span>
          <h2 className="mt-1 text-lg font-semibold text-stone-100">Point & Scan</h2>
          <p className="mt-1 text-sm text-stone-400">
            Open the smartphone camera scanner or enter an exhibit plaque code like EX-101.
          </p>
        </div>
        <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5">
          <span className="text-xs font-bold text-amber-400">STEP 02</span>
          <h2 className="mt-1 text-lg font-semibold text-stone-100">Listen & Learn</h2>
          <p className="mt-1 text-sm text-stone-400">
            Read historical context, explore timelines, and play the built-in audio guide.
          </p>
        </div>
        <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5">
          <span className="text-xs font-bold text-amber-400">STEP 03</span>
          <h2 className="mt-1 text-lg font-semibold text-stone-100">Inspect in 3D</h2>
          <p className="mt-1 text-sm text-stone-400">
            Optionally launch the interactive 3D reconstruction to rotate and zoom the artifact.
          </p>
        </div>
      </section>

      {/* Featured Exhibits */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-stone-100">Featured Supported Exhibits</h2>
          <Link href="/exhibits" className="text-sm font-medium text-amber-400 hover:underline">
            View all →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((exhibit) => (
            <ExhibitCard key={exhibit.id} exhibit={exhibit} />
          ))}
        </div>
      </section>
    </div>
  );
}

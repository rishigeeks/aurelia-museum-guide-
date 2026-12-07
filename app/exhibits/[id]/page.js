import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ExhibitDetailClient from '@/components/ExhibitDetailClient';
import { getExhibitById, getVisitorNotes } from '@/lib/exhibitsStore';

export const dynamic = 'force-dynamic';

// Dynamic SEO Metadata API (INT257 Unit V)
export async function generateMetadata({ params }) {
  const { id } = await params;
  const exhibit = await getExhibitById(id);

  if (!exhibit) {
    return { title: 'Exhibit Not Found | Aurelia Museum Guide' };
  }

  return {
    title: `${exhibit.title} | Aurelia Museum Guide`,
    description: exhibit.summary,
  };
}

export default async function ExhibitDetailPage({ params, searchParams }) {
  const { id } = await params;
  const resolvedSearch = await searchParams;
  const initialTab = resolvedSearch?.tab || 'history';

  const exhibit = await getExhibitById(id);
  if (!exhibit) {
    notFound();
  }

  const notes = await getVisitorNotes(exhibit.id);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between text-sm">
        <Link href="/exhibits" className="text-amber-400 hover:underline">
          ← Back to Exhibits
        </Link>
        <Link href="/scan" className="text-stone-400 hover:text-stone-200">
          Scan Another Exhibit
        </Link>
      </div>

      {/* Exhibit Header Card */}
      <section className="grid gap-6 rounded-3xl border border-stone-800 bg-stone-900/80 p-6 md:grid-cols-12">
        <div className="relative h-64 overflow-hidden rounded-2xl bg-stone-950 md:col-span-5 md:h-auto">
          <Image
            src={exhibit.image}
            alt={exhibit.title}
            fill
            priority
            className="object-cover"
          />
        </div>

        <div className="flex flex-col justify-center space-y-3 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-amber-500/15 px-3 py-1 font-semibold text-amber-300 ring-1 ring-amber-500/30">
              {exhibit.code}
            </span>
            <span className="rounded-full bg-stone-800 px-3 py-1 text-stone-300">
              {exhibit.era}
            </span>
            <span className="rounded-full bg-stone-800 px-3 py-1 text-stone-300">
              {exhibit.year}
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white">{exhibit.title}</h1>
          <p className="text-base text-stone-300">{exhibit.summary}</p>

          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-stone-400">
            <div className="rounded-xl bg-stone-950/70 p-3">
              <span className="block text-stone-500">Origin</span>
              <strong className="text-stone-200">{exhibit.origin}</strong>
            </div>
            <div className="rounded-xl bg-stone-950/70 p-3">
              <span className="block text-stone-500">Location</span>
              <strong className="text-stone-200">{exhibit.galleryRoom}</strong>
            </div>
          </div>
        </div>
      </section>

      <ExhibitDetailClient
        exhibit={exhibit}
        initialNotes={notes}
        initialTab={initialTab}
      />
    </div>
  );
}

import ExhibitCatalogClient from '@/components/ExhibitCatalogClient';
import { getAllExhibits } from '@/lib/exhibitsStore';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Supported Exhibits | Aurelia Museum Guide',
  description: 'Browse all supported museum artifacts with historical timelines and 3D views.',
};

export default async function ExhibitsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const initialEra = resolvedParams?.era || 'All';
  const initialQuery = resolvedParams?.q || '';

  const exhibits = await getAllExhibits();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          Collection Directory
        </p>
        <h1 className="text-3xl font-bold text-stone-100">Supported Museum Exhibits</h1>
        <p className="text-sm text-stone-400">
          Filter by historical era or search by exhibit name, origin, and plaque code.
        </p>
      </div>

      <ExhibitCatalogClient
        initialExhibits={exhibits}
        initialEra={initialEra}
        initialQuery={initialQuery}
      />
    </div>
  );
}

import CameraScanner from '@/components/CameraScanner';
import { getAllExhibits } from '@/lib/exhibitsStore';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Camera Exhibit Scanner | Aurelia Museum Guide',
  description: 'Point your smartphone camera at a supported exhibit to view interactive information.',
};

export default async function ScanPage() {
  const exhibits = await getAllExhibits();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          Live Camera Recognition
        </p>
        <h1 className="text-3xl font-bold text-stone-100">Scan a Museum Exhibit</h1>
        <p className="text-sm text-stone-400">
          Use your smartphone rear camera, enter a plaque code, or tap a demo exhibit target.
        </p>
      </div>

      <CameraScanner supportedExhibits={exhibits} />
    </div>
  );
}

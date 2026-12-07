import { redirect } from 'next/navigation';
import CuratorDashboardClient from '@/components/CuratorDashboardClient';
import { getCuratorSession } from '@/lib/auth';
import { getAllExhibits } from '@/lib/exhibitsStore';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Curator Dashboard | Aurelia Museum Guide',
};

// Protected Server Route checking session cookie before rendering (INT257 Unit IV)
export default async function CuratorPage() {
  const session = await getCuratorSession();
  if (!session) {
    redirect('/login');
  }

  const exhibits = await getAllExhibits();

  return (
    <CuratorDashboardClient
      initialExhibits={exhibits}
      curatorEmail={session.email}
    />
  );
}

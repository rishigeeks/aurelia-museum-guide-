import { NextResponse } from 'next/server';
import { getExhibitById, deleteExhibit } from '@/lib/exhibitsStore';
import { getCuratorSession } from '@/lib/auth';

export async function GET(request, context) {
  const { id } = await context.params;
  const exhibit = await getExhibitById(id);

  if (!exhibit) {
    return NextResponse.json({ error: 'Exhibit not found.' }, { status: 404 });
  }

  return NextResponse.json({ exhibit });
}

export async function DELETE(request, context) {
  const session = await getCuratorSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized curator access.' }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteExhibit(id);

  if (!deleted) {
    return NextResponse.json({ error: 'Exhibit not found.' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Exhibit deleted successfully.' });
}

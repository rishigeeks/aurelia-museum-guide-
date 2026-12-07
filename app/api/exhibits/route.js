import { NextResponse } from 'next/server';
import { getAllExhibits, createExhibit, getExhibitByCode } from '@/lib/exhibitsStore';
import { getCuratorSession } from '@/lib/auth';
import { exhibitSchema } from '@/schemas/exhibitSchema';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (code) {
      const match = await getExhibitByCode(code);
      if (!match) {
        return NextResponse.json({ error: `No exhibit found for code ${code}` }, { status: 404 });
      }
      return NextResponse.json({ exhibit: match });
    }

    const exhibits = await getAllExhibits();
    return NextResponse.json({ exhibits });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load exhibits.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getCuratorSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized curator access.' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = exhibitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await getExhibitByCode(parsed.data.code);
    if (existing) {
      return NextResponse.json(
        { error: `Exhibit code ${parsed.data.code.toUpperCase()} already exists.` },
        { status: 409 }
      );
    }

    const created = await createExhibit(parsed.data);
    return NextResponse.json({ exhibit: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create exhibit.' }, { status: 500 });
  }
}

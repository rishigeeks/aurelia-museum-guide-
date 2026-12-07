'use server';

import { revalidatePath } from 'next/cache';
import { addVisitorNote } from '@/lib/exhibitsStore';
import { visitorNoteSchema } from '@/schemas/exhibitSchema';

/**
 * Next.js Server Action for saving visitor feedback with Zod validation
 * and cache revalidation (INT257 Unit II & Unit III).
 */
export async function addVisitorNoteAction(exhibitId, formValues) {
  const parsed = visitorNoteSchema.safeParse(formValues);

  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors,
      message: 'Please fix the highlighted fields.',
    };
  }

  const savedNote = await addVisitorNote(exhibitId, parsed.data);
  revalidatePath(`/exhibits/${exhibitId}`);

  return {
    success: true,
    note: savedNote,
    message: 'Thank you! Your museum note has been published.',
  };
}

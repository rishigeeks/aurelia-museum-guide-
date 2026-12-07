import { promises as fs } from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'exhibits.json');

/**
 * Reads the JSON datastore from disk.
 * Simple file-based persistence so the app needs no external database setup.
 */
async function readStore() {
  const raw = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

async function writeStore(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getAllExhibits() {
  const store = await readStore();
  return store.exhibits;
}

export async function getExhibitById(id) {
  const store = await readStore();
  return store.exhibits.find((item) => item.id === id) || null;
}

export async function getExhibitByCode(code) {
  const normalized = String(code || '').trim().toUpperCase();
  const store = await readStore();
  return store.exhibits.find((item) => item.code.toUpperCase() === normalized) || null;
}

export async function createExhibit(newExhibit) {
  const store = await readStore();
  const slug = newExhibit.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const created = {
    id: `${slug}-${Date.now().toString().slice(-4)}`,
    code: newExhibit.code.toUpperCase(),
    title: newExhibit.title,
    era: newExhibit.era,
    year: newExhibit.year,
    origin: newExhibit.origin,
    galleryRoom: newExhibit.galleryRoom,
    image: newExhibit.image || '/images/exhibits/rosetta-stone.svg',
    summary: newExhibit.summary,
    historicalContext: newExhibit.historicalContext,
    audioTranscript: newExhibit.summary,
    highlights: [
      `Origin: ${newExhibit.origin}`,
      `Period: ${newExhibit.year}`,
      `Located in ${newExhibit.galleryRoom}`,
    ],
    timeline: [
      { year: newExhibit.year, event: `Created in ${newExhibit.origin}.` },
      { year: 'Present', event: `Displayed in ${newExhibit.galleryRoom}.` },
    ],
    modelType: newExhibit.modelType || 'stele',
    has3D: true,
  };

  // Immutable array update using spread operator (INT252 Unit I)
  const updatedStore = {
    ...store,
    exhibits: [created, ...store.exhibits],
  };

  await writeStore(updatedStore);
  return created;
}

export async function deleteExhibit(id) {
  const store = await readStore();
  const exists = store.exhibits.some((item) => item.id === id);
  if (!exists) return false;

  const updatedStore = {
    ...store,
    exhibits: store.exhibits.filter((item) => item.id !== id),
    notes: store.notes.filter((note) => note.exhibitId !== id),
  };

  await writeStore(updatedStore);
  return true;
}

export async function getVisitorNotes(exhibitId) {
  const store = await readStore();
  return store.notes.filter((note) => note.exhibitId === exhibitId);
}

export async function addVisitorNote(exhibitId, noteInput) {
  const store = await readStore();
  const note = {
    id: `note-${Date.now()}`,
    exhibitId,
    visitorName: noteInput.visitorName,
    rating: Number(noteInput.rating),
    comment: noteInput.comment,
    createdAt: new Date().toISOString(),
  };

  const updatedStore = {
    ...store,
    notes: [note, ...store.notes],
  };

  await writeStore(updatedStore);
  return note;
}

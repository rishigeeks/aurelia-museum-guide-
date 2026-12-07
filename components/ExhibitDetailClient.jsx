'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import AudioGuide from '@/components/AudioGuide';
import { useTourStore } from '@/store/useTourStore';
import { visitorNoteSchema } from '@/schemas/exhibitSchema';
import { addVisitorNoteAction } from '@/app/actions';
import { formatNoteDate } from '@/lib/utils';

// Lazy-load optional 3D reconstruction component (INT257 Unit V: Code Splitting & Lazy Loading)
const Exhibit3DViewer = dynamic(() => import('@/components/Exhibit3DViewer'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-stone-800 bg-stone-900 text-sm text-stone-400">
      Loading interactive 3D reconstruction...
    </div>
  ),
});

const TABS = [
  { id: 'history', label: 'History & Facts' },
  { id: 'multimedia', label: 'Audio & Multimedia' },
  { id: '3d', label: '3D Reconstruction' },
  { id: 'notes', label: 'Visitor Notes' },
];

export default function ExhibitDetailClient({ exhibit, initialNotes = [], initialTab = 'history' }) {
  const validTab = TABS.some((t) => t.id === initialTab) ? initialTab : 'history';
  const [activeTab, setActiveTab] = useState(validTab);

  // Global tour state (Zustand)
  const bookmarkedIds = useTourStore((state) => state.bookmarkedIds);
  const toggleBookmark = useTourStore((state) => state.toggleBookmark);
  const markVisited = useTourStore((state) => state.markVisited);

  const isBookmarked = bookmarkedIds.includes(exhibit.id);

  useEffect(() => {
    markVisited(exhibit.id);
  }, [exhibit.id, markVisited]);

  // Controlled form state for Visitor Notes + Zod validation (INT252 Unit IV)
  const [notes, setNotes] = useState(initialNotes);
  const [visitorName, setVisitorName] = useState('');
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setSubmitStatus('');

    const payload = { visitorName, rating, comment };
    const parsed = visitorNoteSchema.safeParse(payload);

    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addVisitorNoteAction(exhibit.id, parsed.data);
      if (!result.success) {
        setFieldErrors(result.errors || {});
        setSubmitStatus(result.message || 'Could not save note.');
        return;
      }

      setNotes((prev) => [result.note, ...prev]);
      setVisitorName('');
      setRating('5');
      setComment('');
      setSubmitStatus(result.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action & Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Exhibit sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-stone-950'
                  : 'border border-stone-800 bg-stone-900 text-stone-300 hover:border-stone-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => toggleBookmark(exhibit.id)}
          className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
            isBookmarked
              ? 'border-amber-500 bg-amber-500/15 text-amber-300'
              : 'border-stone-700 text-stone-200 hover:border-amber-500/40'
          }`}
        >
          {isBookmarked ? 'Saved in My Tour' : 'Save to My Tour'}
        </button>
      </div>

      {/* Tab 1: Historical Explanation & Timeline */}
      {activeTab === 'history' && (
        <div className="grid gap-6 md:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900/80 p-6 md:col-span-7">
            <h2 className="text-xl font-semibold text-stone-100">
              Historical Explanation
            </h2>
            <p className="leading-relaxed text-stone-300">
              {exhibit.historicalContext}
            </p>

            <h3 className="pt-2 text-base font-semibold text-amber-300">
              Key Artifact Highlights
            </h3>
            <ul className="space-y-2 text-sm text-stone-300">
              {exhibit.highlights.map((fact) => (
                <li key={fact} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900/80 p-6 md:col-span-5">
            <h2 className="mb-4 text-xl font-semibold text-stone-100">
              Historical Timeline
            </h2>
            <ol className="space-y-4 border-l border-stone-700 pl-4">
              {exhibit.timeline.map((step) => (
                <li key={`${step.year}-${step.event}`}>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {step.year}
                  </span>
                  <p className="mt-1 text-sm text-stone-300">{step.event}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* Tab 2: Multimedia & Audio Narration */}
      {activeTab === 'multimedia' && (
        <AudioGuide title={exhibit.title} transcript={exhibit.audioTranscript} />
      )}

      {/* Tab 3: Optional Lazy-Loaded 3D Reconstruction */}
      {activeTab === '3d' && (
        <Exhibit3DViewer title={exhibit.title} modelType={exhibit.modelType} />
      )}

      {/* Tab 4: Controlled Visitor Notes Form with Zod + Server Action */}
      {activeTab === 'notes' && (
        <div className="grid gap-6 md:grid-cols-12">
          <form
            onSubmit={handleNoteSubmit}
            className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900/90 p-5 md:col-span-5"
          >
            <h2 className="text-lg font-semibold text-stone-100">
              Leave a Visitor Note
            </h2>

            <div>
              <label htmlFor="visitorName" className="mb-1 block text-xs font-medium text-stone-300">
                Your Name
              </label>
              <input
                id="visitorName"
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. Aarav"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              />
              {fieldErrors.visitorName && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.visitorName[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="rating" className="mb-1 block text-xs font-medium text-stone-300">
                Exhibit Rating
              </label>
              <select
                id="rating"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="5">5 - Extraordinary</option>
                <option value="4">4 - Very Informative</option>
                <option value="3">3 - Interesting</option>
                <option value="2">2 - Fair</option>
                <option value="1">1 - Needs Improvement</option>
              </select>
            </div>

            <div>
              <label htmlFor="comment" className="mb-1 block text-xs font-medium text-stone-300">
                Observation / Feedback
              </label>
              <textarea
                id="comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you find most interesting?"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              />
              {fieldErrors.comment && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.comment[0]}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
            >
              {isSubmitting ? 'Publishing Note...' : 'Submit Visitor Note'}
            </button>

            {submitStatus && (
              <p className="text-xs text-emerald-400">{submitStatus}</p>
            )}
          </form>

          <div className="space-y-3 md:col-span-7">
            <h2 className="text-lg font-semibold text-stone-100">
              Recent Visitor Reflections ({notes.length})
            </h2>
            {notes.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-stone-800 p-6 text-sm text-stone-400">
                No visitor notes yet. Be the first to leave one!
              </p>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-2xl border border-stone-800 bg-stone-900/70 p-4"
                >
                  <div className="flex items-center justify-between text-xs text-stone-400">
                    <span className="font-semibold text-amber-300">{note.visitorName}</span>
                    <span>
                      {note.rating}/5 · {formatNoteDate(note.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-stone-200">{note.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

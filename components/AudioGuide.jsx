'use client';

import { useState } from 'react';
import { useSpeechGuide } from '@/hooks/useSpeechGuide';

export default function AudioGuide({ title, transcript }) {
  const { isSpeaking, isSupported, play, stop } = useSpeechGuide(transcript);
  const [showTranscript, setShowTranscript] = useState(true);

  return (
    <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Audio Narration Guide
          </p>
          <h3 className="text-lg font-semibold text-stone-100">{title}</h3>
        </div>

        <div className="flex items-center gap-2">
          {isSupported ? (
            isSpeaking ? (
              <button
                type="button"
                onClick={stop}
                className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400"
              >
                Stop Audio
              </button>
            ) : (
              <button
                type="button"
                onClick={play}
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400"
              >
                Play Narration
              </button>
            )
          ) : (
            <span className="text-xs text-stone-400">
              Audio playback unavailable in this browser
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            className="rounded-xl border border-stone-700 px-3 py-2 text-xs font-medium text-stone-300 hover:border-stone-500"
          >
            {showTranscript ? 'Hide Transcript' : 'Show Transcript'}
          </button>
        </div>
      </div>

      {/* Simple visual indicator while audio is speaking */}
      {isSpeaking && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-amber-400" />
          <span>Narrating historical commentary aloud...</span>
        </div>
      )}

      {showTranscript && (
        <p className="mt-4 rounded-xl bg-stone-950/70 p-4 text-sm leading-relaxed text-stone-300">
          {transcript}
        </p>
      )}
    </div>
  );
}

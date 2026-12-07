'use client';

export default function Error({ error, reset }) {
  return (
    <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-500/30 bg-stone-900 p-8 text-center">
      <h2 className="text-xl font-bold text-stone-100">Something went wrong</h2>
      <p className="mt-2 text-sm text-stone-400">
        {error?.message || 'Unable to load museum exhibit data.'}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400"
      >
        Try Again
      </button>
    </div>
  );
}

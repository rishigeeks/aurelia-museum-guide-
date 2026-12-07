'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { exhibitSchema } from '@/schemas/exhibitSchema';

const INITIAL_FORM = {
  code: '',
  title: '',
  era: '',
  year: '',
  origin: '',
  galleryRoom: '',
  summary: '',
  historicalContext: '',
  modelType: 'stele',
};

export default function CuratorDashboardClient({ initialExhibits = [], curatorEmail }) {
  const router = useRouter();
  const [exhibits, setExhibits] = useState(initialExhibits);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusMsg, setStatusMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setStatusMsg('');

    const parsed = exhibitSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/exhibits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatusMsg(data.error || 'Could not add exhibit.');
        return;
      }

      setExhibits((prev) => [data.exhibit, ...prev]);
      setFormData(INITIAL_FORM);
      setStatusMsg(`Added "${data.exhibit.title}" (${data.exhibit.code}) to supported exhibits.`);
      router.refresh();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/exhibits/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setExhibits((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Protected Curator Route
          </p>
          <h1 className="text-2xl font-bold text-stone-100">Museum Exhibit Manager</h1>
          <p className="text-sm text-stone-400">Signed in as {curatorEmail}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-stone-700 px-4 py-2 text-sm font-medium text-stone-200 hover:border-rose-500/60 hover:text-rose-300"
        >
          Sign Out
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Add Supported Exhibit Form */}
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900/90 p-6 lg:col-span-5"
        >
          <h2 className="text-lg font-semibold text-stone-100">Add New Supported Exhibit</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-stone-300">Code</label>
              <input
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="EX-106"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
              />
              {fieldErrors.code && <p className="mt-1 text-xs text-rose-400">{fieldErrors.code[0]}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs text-stone-300">3D Shape</label>
              <select
                name="modelType"
                value={formData.modelType}
                onChange={handleChange}
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
              >
                <option value="stele">Stone Stele</option>
                <option value="pyramid">Pyramid</option>
                <option value="amphora">Amphora Vase</option>
                <option value="astrolabe">Astrolabe Rings</option>
                <option value="pillar">Statue Pillar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-300">Exhibit Title</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Bronze Sundial"
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
            />
            {fieldErrors.title && <p className="mt-1 text-xs text-rose-400">{fieldErrors.title[0]}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-stone-300">Era</label>
              <input
                name="era"
                value={formData.era}
                onChange={handleChange}
                placeholder="Ancient Rome"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
              />
              {fieldErrors.era && <p className="mt-1 text-xs text-rose-400">{fieldErrors.era[0]}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs text-stone-300">Year</label>
              <input
                name="year"
                value={formData.year}
                onChange={handleChange}
                placeholder="120 CE"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
              />
              {fieldErrors.year && <p className="mt-1 text-xs text-rose-400">{fieldErrors.year[0]}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-stone-300">Origin</label>
              <input
                name="origin"
                value={formData.origin}
                onChange={handleChange}
                placeholder="Rome, Italy"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
              />
              {fieldErrors.origin && <p className="mt-1 text-xs text-rose-400">{fieldErrors.origin[0]}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs text-stone-300">Gallery Room</label>
              <input
                name="galleryRoom"
                value={formData.galleryRoom}
                onChange={handleChange}
                placeholder="Hall 3"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
              />
              {fieldErrors.galleryRoom && <p className="mt-1 text-xs text-rose-400">{fieldErrors.galleryRoom[0]}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-300">Short Summary</label>
            <textarea
              name="summary"
              rows={2}
              value={formData.summary}
              onChange={handleChange}
              placeholder="Brief overview shown in camera scan overlay..."
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
            />
            {fieldErrors.summary && <p className="mt-1 text-xs text-rose-400">{fieldErrors.summary[0]}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-300">Historical Context</label>
            <textarea
              name="historicalContext"
              rows={3}
              value={formData.historicalContext}
              onChange={handleChange}
              placeholder="Detailed historical explanation for museum visitors..."
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100"
            />
            {fieldErrors.historicalContext && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.historicalContext[0]}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
          >
            {isSaving ? 'Saving Exhibit...' : 'Publish Exhibit'}
          </button>

          {statusMsg && <p className="text-xs text-amber-300">{statusMsg}</p>}
        </form>

        {/* Current Exhibits List */}
        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-lg font-semibold text-stone-100">
            Supported Exhibits ({exhibits.length})
          </h2>

          {exhibits.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/70 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
                    {item.code}
                  </span>
                  <h3 className="font-semibold text-stone-100">{item.title}</h3>
                </div>
                <p className="mt-1 text-xs text-stone-400">
                  {item.era} · {item.year} · {item.galleryRoom}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="rounded-lg border border-stone-700 px-3 py-1.5 text-xs font-medium text-stone-300 hover:border-rose-500/50 hover:text-rose-300"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginSchema } from '@/schemas/exhibitSchema';

export default function CuratorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('curator@museum.edu');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setErrorMsg('');

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Login failed.');
        return;
      }

      router.push('/curator');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-stone-800 bg-stone-900/90 p-7"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Curator Authentication
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-100">Curator Sign In</h1>
          <p className="mt-1 text-xs text-stone-400">
            Demo credentials: curator@museum.edu / curator123
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-1 block text-xs font-medium text-stone-300">
            Curator Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2.5 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-xs font-medium text-stone-300">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter curator password"
            className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2.5 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
          />
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.password[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
        >
          {loading ? 'Signing In...' : 'Access Curator Portal'}
        </button>
      </form>
    </div>
  );
}

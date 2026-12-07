'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCamera } from '@/hooks/useCamera';
import { useTourStore } from '@/store/useTourStore';

export default function CameraScanner({ supportedExhibits = [] }) {
  const { videoRef, status, errorMessage, startCamera, stopCamera, captureFrame } =
    useCamera();

  const markVisited = useTourStore((state) => state.markVisited);

  const [exhibitCode, setExhibitCode] = useState('');
  const [capturedImage, setCapturedImage] = useState(null);
  const [detectedExhibit, setDetectedExhibit] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  // Identifies an exhibit by code via the Next.js Route Handler (/api/exhibits?code=...)
  const identifyByCode = async (codeToFind, snapshot = null) => {
    const cleanCode = codeToFind.trim().toUpperCase();
    if (!cleanCode) {
      setLookupError('Please enter or select an exhibit code (e.g., EX-101).');
      return;
    }

    setLookupLoading(true);
    setLookupError('');

    try {
      const response = await fetch(`/api/exhibits?code=${encodeURIComponent(cleanCode)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Exhibit not recognized.');
      }

      setDetectedExhibit(data.exhibit);
      if (snapshot) setCapturedImage(snapshot);
      markVisited(data.exhibit.id);
    } catch (err) {
      setDetectedExhibit(null);
      setLookupError(err.message || 'Could not identify exhibit.');
    } finally {
      setLookupLoading(false);
    }
  };

  // Captures a live frame from the smartphone/webcam and attempts QR/code detection
  const handleCaptureScan = async () => {
    const frame = captureFrame();
    if (!frame) return;

    setCapturedImage(frame);

    // Optional native BarcodeDetector when supported on mobile Chrome/Android
    if (typeof window !== 'undefined' && 'BarcodeDetector' in window && videoRef.current) {
      try {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const codes = await detector.detect(videoRef.current);
        if (codes.length > 0 && codes[0].rawValue) {
          await identifyByCode(codes[0].rawValue, frame);
          return;
        }
      } catch {
        // Fallback to manual target selection below
      }
    }

    // If no QR code was detected in the frame, match the entered code or first exhibit for demo
    const fallbackCode = exhibitCode.trim() || supportedExhibits[0]?.code || 'EX-101';
    await identifyByCode(fallbackCode, frame);
  };

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    await identifyByCode(exhibitCode);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Smartphone Camera Viewfinder */}
      <section className="space-y-4 lg:col-span-7">
        <div className="relative overflow-hidden rounded-2xl border border-stone-800 bg-stone-950">
          <div className="relative aspect-[4/3] w-full bg-stone-900">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover ${
                status === 'active' ? 'block' : 'hidden'
              }`}
            />

            {status !== 'active' && (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <div className="mb-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-300">
                  Smartphone & Webcam Viewfinder
                </div>
                <p className="max-w-md text-sm text-stone-400">
                  Start your camera to point at a supported museum exhibit plaque or QR code.
                  If no camera is available, use the Exhibit Code or Demo Targets on the right.
                </p>
              </div>
            )}

            {/* AR-style viewfinder reticle */}
            <div className="pointer-events-none absolute inset-6 rounded-xl border border-amber-400/35">
              <div className="absolute -left-0.5 -top-0.5 h-6 w-6 border-l-2 border-t-2 border-amber-400" />
              <div className="absolute -right-0.5 -top-0.5 h-6 w-6 border-r-2 border-t-2 border-amber-400" />
              <div className="absolute -bottom-0.5 -left-0.5 h-6 w-6 border-b-2 border-l-2 border-amber-400" />
              <div className="absolute -bottom-0.5 -right-0.5 h-6 w-6 border-b-2 border-r-2 border-amber-400" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 bg-stone-900/90 p-4">
            {status !== 'active' ? (
              <button
                type="button"
                onClick={startCamera}
                disabled={status === 'starting'}
                className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
              >
                {status === 'starting' ? 'Opening Camera...' : 'Start Camera'}
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCaptureScan}
                  disabled={lookupLoading}
                  className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400"
                >
                  {lookupLoading ? 'Scanning...' : 'Capture & Identify Exhibit'}
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-xl border border-stone-700 px-4 py-2.5 text-sm font-medium text-stone-200 hover:border-stone-500"
                >
                  Stop Camera
                </button>
              </div>
            )}

            <span className="text-xs text-stone-400">
              Camera status: <strong className="text-stone-200">{status}</strong>
            </span>
          </div>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
            {errorMessage}
          </div>
        )}

        {/* Captured snapshot preview */}
        {capturedImage && (
          <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-3">
            <p className="mb-2 text-xs font-medium text-stone-400">Captured Camera Frame</p>
            <Image
              src={capturedImage}
              alt="Captured exhibit camera frame"
              width={640}
              height={480}
              unoptimized
              className="h-36 w-full rounded-lg object-cover"
            />
          </div>
        )}
      </section>

      {/* Right: Code Input, Demo Targets & Recognized Result */}
      <section className="space-y-5 lg:col-span-5">
        <form
          onSubmit={handleCodeSubmit}
          className="rounded-2xl border border-stone-800 bg-stone-900/90 p-5"
        >
          <h2 className="text-base font-semibold text-stone-100">
            Enter Exhibit Plaque Code
          </h2>
          <p className="mt-1 text-xs text-stone-400">
            Type the code next to the exhibit (for example: EX-101 to EX-105).
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={exhibitCode}
              onChange={(e) => setExhibitCode(e.target.value)}
              placeholder="e.g. EX-101"
              className="flex-1 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={lookupLoading}
              className="rounded-xl bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-white"
            >
              {lookupLoading ? 'Finding...' : 'Identify'}
            </button>
          </div>
          {lookupError && (
            <p className="mt-2 text-xs text-rose-400">{lookupError}</p>
          )}
        </form>

        {/* Demo Target Cards for easy classroom/presentation testing */}
        <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
          <h2 className="text-base font-semibold text-stone-100">
            Demo Supported Exhibits (Tap to Simulate Scan)
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {supportedExhibits.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setExhibitCode(item.code);
                  identifyByCode(item.code);
                }}
                className="flex items-center justify-between rounded-xl border border-stone-800 bg-stone-950/70 px-3 py-2.5 text-left transition hover:border-amber-500/50"
              >
                <div>
                  <p className="text-sm font-medium text-stone-100">{item.title}</p>
                  <p className="text-xs text-stone-400">{item.galleryRoom}</p>
                </div>
                <span className="rounded-md bg-amber-500/15 px-2 py-1 text-xs font-semibold text-amber-300">
                  {item.code}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Overlay Card when an Exhibit is Identified */}
        {detectedExhibit && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/25 p-5">
            <span className="inline-block rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              Exhibit Recognized ({detectedExhibit.code})
            </span>

            <div className="mt-3 flex items-center gap-3">
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-950">
                <Image
                  src={detectedExhibit.image}
                  alt={detectedExhibit.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {detectedExhibit.title}
                </h3>
                <p className="text-xs text-stone-300">
                  {detectedExhibit.era} · {detectedExhibit.year}
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm text-stone-200">{detectedExhibit.summary}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/exhibits/${detectedExhibit.id}`}
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400"
              >
                Open Interactive Guide
              </Link>
              <Link
                href={`/exhibits/${detectedExhibit.id}?tab=3d`}
                className="rounded-xl border border-stone-700 px-4 py-2 text-sm font-medium text-stone-200 hover:border-amber-500/50"
              >
                View 3D Reconstruction
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

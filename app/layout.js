import './globals.css';
import Navbar from '@/components/Navbar';
import { AccessibilityProvider } from '@/context/AccessibilityContext';

export const metadata = {
  title: process.env.NEXT_PUBLIC_MUSEUM_NAME || 'Aurelia Interactive Museum Guide',
  description:
    'Point your smartphone camera at supported museum exhibits for interactive history, audio narration, and 3D reconstructions.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-stone-950 font-sans text-stone-100">
        <AccessibilityProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-stone-800 bg-stone-950 py-6 text-center text-xs text-stone-500">
            {process.env.NEXT_PUBLIC_MUSEUM_NAME || 'Aurelia Interactive Museum Guide'} · Built with Next.js & React
          </footer>
        </AccessibilityProvider>
      </body>
    </html>
  );
}

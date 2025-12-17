import Link from 'next/link';
import { logger } from '@/lib/logger';

export const metadata = {
  title: 'GCP Logging | Minimal',
  description: 'Production-grade structured JSON logging for Next.js.',
};

export default function Home() {
  logger.info('Home page rendered', { page: '/', timestamp: new Date().toISOString() });

  return (
    <div className="min-h-screen flex flex-col justify-center items-center max-w-5xl mx-auto font-sans antialiased text-slate-200">
      {/* Minimal Header */}
      <header className="mb-20">

        <div className="flex gap-6 items-center">
          <Link
            href="/demo"
            className="px-6 py-3 bg-white text-black font-medium text-sm hover:bg-slate-200 transition-colors"
          >
            Launch Demo Console
          </Link>
          <a
            href="https://cloud.google.com/logging"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 border border-white/20 text-slate-300 font-medium text-sm hover:bg-white/5 transition-colors"
          >
            Documentation
          </a>
        </div>
      </header>
    </div>
  );
}

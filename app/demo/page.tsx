import { LoggingDemo } from '@/components/LoggingDemo';
import { logger } from '@/lib/logger';

export const metadata = {
    title: 'GCP Logging | Minimal',
    description: 'Clean, production-grade logging demonstration.',
};

export default function DemoPage() {
    logger.info('Page viewed', { page: 'demo-minimal' });

    return (
        <main className="min-h-screen p-8 md:p-24 max-w-5xl mx-auto font-sans antialiased text-slate-200">

            {/* Main Interface */}
            <section >
                <div className="mb-8 flex items-end justify-between">
                    <h2 className="text-xl font-medium text-white">Interactive Console</h2>
                    <span className="text-xs text-slate-500 font-mono">LIVE SESSION</span>
                </div>

                <div className="minimal-card rounded-none border border-white/10 bg-black/20 p-1">
                    <div className="bg-[#0c0c0e] p-6 min-h-[500px]">
                        <LoggingDemo />
                    </div>
                </div>
            </section>


        </main>
    );
}

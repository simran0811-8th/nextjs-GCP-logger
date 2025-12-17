'use client';

import { useState, useTransition } from 'react';
import {
    demoInfoLog,
    demoWarnLog,
    demoErrorLog,
    demoDebugLog,
    demoOperationTracking,
} from '@/lib/actions/demo-actions';

interface LogResult {
    type: 'success' | 'error' | 'info';
    message: string;
    data?: Record<string, unknown>;
    timestamp: string;
}

export function LoggingDemo() {
    const [results, setResults] = useState<LogResult[]>([]);
    const [isPending, startTransition] = useTransition();

    const addResult = (result: LogResult) => {
        setResults((prev) => [result, ...prev].slice(0, 50));
    };

    const runDemo = async (
        name: string,
        action: () => Promise<Record<string, unknown>>
    ) => {
        startTransition(async () => {
            try {
                const result = await action();
                addResult({
                    type: result.success ? 'success' : 'error',
                    message: `${name}: ${result.message || 'Completed'}`,
                    data: result,
                    timestamp: new Date().toISOString(),
                });
            } catch (error) {
                addResult({
                    type: 'error',
                    message: `${name}: ${(error as Error).message}`,
                    timestamp: new Date().toISOString(),
                });
            }
        });
    };

    return (
        <div className="grid lg:grid-cols-2 gap-12 h-full">
            {/* Controls */}
            <div className="space-y-10">
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4 border-b border-white/10 pb-2">
                        Standard Events
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => runDemo('Info', () => demoInfoLog('User action'))}
                            disabled={isPending}
                            className="bg-white text-black hover:bg-slate-200 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 text-left"
                        >
                            Log Info
                        </button>
                        <button
                            onClick={() => runDemo('Warning', () => demoWarnLog(90, 100))}
                            disabled={isPending}
                            className="border border-white/20 text-white hover:bg-white/5 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 text-left"
                        >
                            Log Warning
                        </button>
                        <button
                            onClick={() => runDemo('Error', () => demoErrorLog('Critical failure'))}
                            disabled={isPending}
                            className="border border-red-500/50 text-red-400 hover:bg-red-500/10 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 text-left"
                        >
                            Log Error
                        </button>
                        <button
                            onClick={() => runDemo('Debug', () => demoDebugLog({ x: 1 }))}
                            disabled={isPending}
                            className="border border-white/20 text-slate-400 hover:bg-white/5 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 text-left"
                        >
                            Log Debug
                        </button>
                    </div>
                </div>

                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4 border-b border-white/10 pb-2">
                        Operations & API
                    </h3>
                    <div className="grid gap-3">
                        <button
                            onClick={() => runDemo('Trace', () => demoOperationTracking(300))}
                            disabled={isPending}
                            className="flex items-center justify-between border border-white/10 text-slate-300 hover:border-white/30 px-4 py-2 text-sm transition-colors"
                        >
                            <span>Trace Operation</span>
                            <span className="text-[10px] text-slate-600 font-mono">200ms</span>
                        </button>
                        <button
                            onClick={async () => {
                                const res = await fetch('/api/demo/simulate?scenario=error');
                                const data = await res.json();
                                addResult({
                                    type: 'error',
                                    message: `API: ${data.error}`,
                                    timestamp: new Date().toISOString()
                                });
                            }}
                            disabled={isPending}
                            className="flex items-center justify-between border border-white/10 text-slate-300 hover:border-white/30 px-4 py-2 text-sm transition-colors"
                        >
                            <span>Simulate API Error</span>
                            <span className="text-[10px] text-slate-600 font-mono">500</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Output Feed */}
            <div className="flex flex-col h-full max-h-[500px] overflow-y-auto">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-500 font-mono">OUTPUT_STREAM</span>
                    <button
                        onClick={() => setResults([])}
                        className="text-[10px] text-slate-600 hover:text-white uppercase tracking-wider transition-colors"
                    >
                        Clear
                    </button>
                </div>
                <div className="flex-1 border border-white/5 bg-black/40 p-4 font-mono text-xs overflow-y-auto custom-scrollbar">
                    {results.length === 0 ? (
                        <div className="text-slate-700 h-full flex items-center justify-center">
                            _waiting_for_input
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {results.map((log, i) => (
                                <div key={i} className="animate-in fade-in duration-200">
                                    <div className="flex items-baseline gap-3 mb-1">
                                        <span className="text-slate-600 shrink-0">
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </span>
                                        <span className={`
                                            font-medium uppercase tracking-wide text-[10px]
                                            ${log.type === 'success' ? 'text-emerald-500' : ''}
                                            ${log.type === 'error' ? 'text-red-500' : ''}
                                            ${log.type === 'info' ? 'text-blue-400' : ''}
                                        `}>
                                            {log.type}
                                        </span>
                                        <span className="text-slate-300">{log.message}</span>
                                    </div>
                                    {log.data && (
                                        <div className="pl-16 text-slate-500 overflow-x-auto mt-1">
                                            <pre className="whitespace-pre-wrap font-mono text-[10px] leading-tight bg-black/20 p-2 rounded border border-white/5">
                                                {JSON.stringify(log.data, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

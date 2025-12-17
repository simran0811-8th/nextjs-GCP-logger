import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

/**
 * GET /api/demo/simulate
 * Simulates various scenarios to generate different log types
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const scenario = searchParams.get('scenario') || 'success';
    const requestId = crypto.randomUUID();
    const startTime = Date.now();

    logger.info('Simulation started', { requestId, scenario });

    try {
        switch (scenario) {
            case 'success':
                await new Promise(resolve => setTimeout(resolve, 100));
                logger.info('Successful operation completed', { requestId });
                break;

            case 'slow':
                logger.warn('Slow operation detected', { requestId, expectedDuration: '2s' });
                await new Promise(resolve => setTimeout(resolve, 2000));
                logger.info('Slow operation completed', { requestId, actualDuration: '2s' });
                break;

            case 'warning':
                logger.warn('Resource approaching threshold', {
                    requestId,
                    resource: 'memory',
                    current: '85%',
                    threshold: '80%'
                });
                break;

            case 'error':
                throw new Error('Simulated error for demonstration');

            case 'database':
                const dbResult = await logger.withOperation(
                    'databaseQuery',
                    async () => {
                        await new Promise(resolve => setTimeout(resolve, 150));
                        return { rows: 42, cached: false };
                    },
                    { requestId, table: 'users' }
                );
                logger.debug('Database query result', { requestId, result: dbResult.data });
                break;

            default:
                logger.warn('Unknown scenario requested', { requestId, providedScenario: scenario });
        }

        const durationMs = Date.now() - startTime;
        logger.info('Request completed', { requestId, scenario, durationMs, status: 200 });

        return NextResponse.json({
            success: true,
            scenario,
            requestId,
            durationMs,
            message: `Scenario '${scenario}' executed successfully. Check server logs.`
        });

    } catch (error) {
        const durationMs = Date.now() - startTime;
        logger.error('Simulation failed', error as Error, { requestId, scenario, durationMs });

        return NextResponse.json(
            {
                success: false,
                error: (error as Error).message,
                scenario,
                requestId
            },
            { status: 500 }
        );
    }
}

import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

/**
 * GET /api/demo
 * Demo API endpoint with logging
 */
export async function GET(request: NextRequest) {
    const startTime = Date.now();
    const requestId = crypto.randomUUID();

    logger.info('API request received', {
        requestId,
        path: '/api/demo',
        method: 'GET',
        userAgent: request.headers.get('user-agent'),
    });

    try {
        // Simulate some processing
        await new Promise(resolve => setTimeout(resolve, 100));

        const durationMs = Date.now() - startTime;
        logger.info('API request completed', { requestId, durationMs, status: 200 });

        return NextResponse.json({
            success: true,
            message: 'Demo API endpoint working!',
            requestId,
            durationMs,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        const durationMs = Date.now() - startTime;
        logger.error('API request failed', error as Error, { requestId, durationMs });

        return NextResponse.json(
            { success: false, error: 'Internal server error', requestId },
            { status: 500 }
        );
    }
}

/**
 * POST /api/demo
 * Demo POST endpoint with operation tracking
 */
export async function POST(request: NextRequest) {
    const requestId = crypto.randomUUID();

    try {
        const body = await request.json();
        logger.info('Processing POST request', { requestId, bodySize: JSON.stringify(body).length });

        // Track the operation
        const result = await logger.withOperation(
            'processApiRequest',
            async () => {
                await new Promise(resolve => setTimeout(resolve, body.delay || 200));

                if (body.shouldFail) {
                    throw new Error('Simulated failure from request body');
                }

                return {
                    processed: true,
                    data: body,
                    timestamp: new Date().toISOString()
                };
            },
            { requestId, operation: 'demo-post' }
        );

        if (!result.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: result.error?.message,
                    requestId,
                    durationMs: result.durationMs
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            requestId,
            result: result.data,
            durationMs: result.durationMs
        });

    } catch (error) {
        logger.error('Failed to process POST request', error as Error, { requestId });

        return NextResponse.json(
            { success: false, error: 'Invalid request body', requestId },
            { status: 400 }
        );
    }
}

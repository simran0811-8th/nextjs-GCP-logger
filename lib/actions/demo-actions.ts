'use server';

import { logger } from '@/lib/logger';

// ============================================
// DEMO SERVER ACTIONS WITH LOGGING
// ============================================

/**
 * Demo: Basic info logging
 */
export async function demoInfoLog(message: string) {
    const context = {
        userMessage: message,
        action: 'demoInfoLog',
        source: 'server-action',
        data: {
            userMessage: message,
            action: 'demoInfoLog',
            source: 'server-action',
            timestamp: new Date().toISOString()
        }
    };

    logger.info('User triggered info log', context);

    return {
        success: true,
        message: 'Info logged successfully',
        loggedContext: context
    };
}

/**
 * Demo: Warning logging with thresholds
 */
export async function demoWarnLog(current: number, limit: number) {
    const percentage = (current / limit) * 100;

    logger.warn('Resource usage threshold warning', {
        action: 'demoWarnLog',
        current,
        limit,
        percentage: `${percentage.toFixed(1)}%`,
        source: 'server-action',
        data: {
            action: 'demoWarnLog',
            current,
            limit,
            percentage: `${percentage.toFixed(1)}%`,
            source: 'server-action',
            timestamp: new Date().toISOString()
        }
    });

    return {
        success: true,
        message: `Warning logged: ${percentage.toFixed(1)}% of limit reached`
    };
}

/**
 * Demo: Error logging with Error object
 */
export async function demoErrorLog(errorMessage: string) {
    const simulatedError = new Error(errorMessage);
    (simulatedError as Error & { code?: string }).code = 'DEMO_ERROR';

    logger.error('Simulated error occurred', simulatedError, {
        action: 'demoErrorLog',
        source: 'server-action',
        data: {
            action: 'demoErrorLog',
            source: 'server-action',
            timestamp: new Date().toISOString()
        }
    });

    return { success: true, message: 'Error logged successfully' };
}

/**
 * Demo: Debug logging (only visible in development)
 */
export async function demoDebugLog(data: Record<string, unknown>) {
    logger.debug('Debug information captured', {
        action: 'demoDebugLog',
        payload: data,
        source: 'server-action',
        note: 'This log is hidden in production unless LOG_LEVEL=debug',
        data: {
            action: 'demoDebugLog',
            source: 'server-action',
            timestamp: new Date().toISOString()
        }
    });

    return { success: true, message: 'Debug logged (visible in dev only)' };
}

/**
 * Demo: Operation tracking with automatic timing
 */
export async function demoOperationTracking(operationDuration: number, shouldFail: boolean = false) {
    const result = await logger.withOperation(
        'simulatedDatabaseOperation',
        async () => {
            // Simulate async operation
            await new Promise(resolve => setTimeout(resolve, operationDuration));

            if (shouldFail) {
                throw new Error('Simulated operation failure');
            }

            return {
                recordsProcessed: Math.floor(Math.random() * 1000),
                timestamp: new Date().toISOString()
            };
        },
        {
            operationType: 'database-query',
            expectedDuration: `${operationDuration}ms`,
            source: 'server-action'
        }
    );

    return {
        success: result.success,
        durationMs: result.durationMs,
        data: result.data,
        error: result.error?.message
    };
}

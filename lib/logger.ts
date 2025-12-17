import winston from 'winston';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * Standard Context for all logs.
 * Extend this interface to enforce required fields across your application.
 */
export interface LogContext {
    service?: string;
    version?: string;
    environment?: string;
    requestId?: string;
    userId?: string;
    [key: string]: unknown; // Allow generic additional fields
}

/**
 * Metadata passed to individual log calls.
 * You can make specific fields required here if needed.
 */
export type LogMetadata<T = Record<string, unknown>> = T & LogContext;

// ============================================
// GCP SEVERITY LEVELS MAPPING
// ============================================
const GCP_SEVERITY: Record<string, string> = {
    error: 'ERROR',
    warn: 'WARNING',
    info: 'INFO',
    debug: 'DEBUG',
};

// ============================================
// CONFIGURATION
// ============================================
const SERVICE_NAME = process.env.SERVICE_NAME || 'gcp-logging-demo';
const SERVICE_VERSION = process.env.SERVICE_VERSION || '1.0.0';
const ENVIRONMENT = process.env.NODE_ENV || 'development';

// ============================================
// FORMATTER
// ============================================
const gcpFormat = winston.format((info) => {
    const { level, message, timestamp, labels, ...meta } = info;
    return {
        level,
        severity: GCP_SEVERITY[level] || 'DEFAULT',
        timestamp: timestamp,
        message: message,
        serviceContext: {
            service: SERVICE_NAME,
            version: SERVICE_VERSION,
        },
        labels: {
            environment: ENVIRONMENT,
            ...(labels as Record<string, string> || {}),
        },
        ...meta, // Spread remaining metadata to top level or jsonPayload
    };
});

// ============================================
// WINSTON INSTANCE
// ============================================
const _winstonLogger = winston.createLogger({
    level: process.env.LOG_LEVEL || (ENVIRONMENT === 'development' ? 'debug' : 'info'),
    format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.sssZ' }),
        winston.format.errors({ stack: true }),
        gcpFormat(),
        winston.format.json()
    ),
    defaultMeta: {}, // We handle metadata manually to keep control
    transports: [
        new winston.transports.Console({
            format: ENVIRONMENT === 'development'
                ? winston.format.combine(
                    winston.format.colorize(),
                    winston.format.printf(({ level, message, timestamp, ...meta }) => {
                        // Filter out heavy objects for clean dev output
                        const { serviceContext, ...rest } = meta;
                        const metaStr = Object.keys(rest).length > 0
                            ? ` \x1b[90m${JSON.stringify(rest)}\x1b[0m`
                            : '';
                        return `${timestamp} [${level}]: ${message}${metaStr}`;
                    })
                )
                : winston.format.json()
        })
    ]
});

// ============================================
// GENERIC LOGGER CLASS
// ============================================
class Logger {
    private context: LogContext;

    constructor(context: LogContext = {}) {
        this.context = context;
    }

    /**
     * Create a child logger with bound context.
     * Useful for request-scoped or component-scoped logging.
     */
    public child(bindings: LogContext): Logger {
        return new Logger({ ...this.context, ...bindings });
    }

    private mergeContext(data?: LogMetadata): LogContext {
        return { ...this.context, ...data };
    }

    public error(message: string, error?: Error | null, data?: LogMetadata) {
        const meta = this.mergeContext(data);
        _winstonLogger.error(message, {
            error: error?.message,
            stack: error?.stack,
            code: (error as Error & { code?: string })?.code,
            ...meta
        });
    }

    public warn(message: string, data?: LogMetadata) {
        _winstonLogger.warn(message, this.mergeContext(data));
    }

    public info(message: string, data?: LogMetadata) {
        _winstonLogger.info(message, this.mergeContext(data));
    }

    public debug(message: string, data?: LogMetadata) {
        _winstonLogger.debug(message, this.mergeContext(data));
    }

    /**
     * High-precision operation tracking.
     * Enforces 'operation' field presence via argument.
     */
    public async withOperation<T>(
        operationName: string,
        fn: () => Promise<T>,
        metadata: LogMetadata = {}
    ): Promise<{ success: boolean; data?: T; error?: Error; durationMs: number }> {
        const startTime = process.hrtime();
        const opContext = { ...this.context, operation: operationName, ...metadata };

        this.info(`Operation started: ${operationName}`, { ...opContext, status: 'started' });

        try {
            const result = await fn();
            const [seconds, nanoseconds] = process.hrtime(startTime);
            const durationMs = (seconds * 1000) + (nanoseconds / 1e6);

            this.info(`Operation completed: ${operationName}`, {
                ...opContext,
                status: 'success',
                durationMs: Number(durationMs.toFixed(2))
            });

            return { success: true, data: result, durationMs };
        } catch (error) {
            const [seconds, nanoseconds] = process.hrtime(startTime);
            const durationMs = (seconds * 1000) + (nanoseconds / 1e6);

            this.error(`Operation failed: ${operationName}`, error as Error, {
                ...opContext,
                status: 'failed',
                durationMs: Number(durationMs.toFixed(2))
            });

            return { success: false, error: error as Error, durationMs };
        }
    }
}

// Export singleton instance as default
export const logger = new Logger();

// Export class for custom instantiation if needed
export { Logger };

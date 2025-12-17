# Production Logging System for Next.js & GCP

This project implements a production-grade, structured logging system designed for **Google Cloud Platform (GCP) Cloud Logging**. It replaces standard `console.log` statements with a strictly typed, JSON-structured output that GCP can automatically ingest, index, and alert on.

## 🌟 Key Features

- **Structured JSON Output**: All logs are emitted as single-line JSON objects, required for modern observability stacks.
- **GCP Severity Mapping**: Austomatically maps standard log levels (`info`, `warn`, `error`) to GCP severities (`INFO`, `WARNING`, `ERROR`, `DEBUG`) so the color-coding and filtering work natively in the GCP Console.
- **Service Context Injection**: Automatically attaches `service`, `version`, and `environment` to every log entry for easier correlation.
- **Operation Tracking**: dedicated `withOperation` wrapper to automatically track duration, success, and failure of async functions.
- **Developer Experience**:
  - **Local Development**: Pretty-printed, colorized output for readability.
  - **Production**: Compressed JSON for machine ingestion.

---

## 🚀 Quick Start

### 1. Installation

The logger relies on `winston`. If you are porting this to another project:

```bash
npm install winston
```

### 2. Environment Configuration

Create a `.env` file to control the logger's behavior:

```bash
# Required for Service Context identifying in GCP
SERVICE_NAME="my-nextjs-app"
SERVICE_VERSION="1.0.0"

# Logging Controls
LOG_LEVEL="info" # 'debug', 'info', 'warn', 'error'
NODE_ENV="development" # 'development' triggers pretty-printing
```

### 3. Basic Usage

Import the singleton `logger` instance from `@/lib/logger`.

```typescript
import { logger } from '@/lib/logger';

// 1. Info Log with Metadata
logger.info('Order processed successfully', { 
  orderId: 'ORD-123', 
  amount: 99.99 
});

// 2. Warning Log
logger.warn('Rate limit approaching', { 
  currentUsage: 95, 
  limit: 100 
});

// 3. Error Log (Pass the Error object as the second argument)
try {
  throw new Error('Database connection failed');
} catch (err) {
  // The error stack trace is automatically captured and formatted for GCP
  logger.error('Failed to connect to DB', err as Error, { 
    host: 'db.internal',
    retries: 3 
  });
}
```

### 4. Flexible Metadata (The Power of Structured Logging)

The second argument to any log method is an object where you can pass **ANY** data you want. This is the most powerful feature of structured logging.

- **Arbitrary Key-Values**: You aren't limited to a fixed schema.
- **Nested Objects**: You can pass deeply nested objects, arrays, or JSON.
- **Searchable**: All these fields become queryable in GCP.

```typescript
// Example: Logging a complex cart checkout event
logger.info('Cart Checkout Initiated', {
  cartId: 'c-999',
  currency: 'USD',
  value: 450.00,
  items: [
    { sku: 'item-1', qty: 2, price: 50 },
    { sku: 'item-2', qty: 1, price: 350 }
  ],
  user: {
    id: 'u-123',
    tier: 'premium',
    preferences: { marketing: true }
  },
  meta: {
    sessionId: 'sess-abc',
    ip: '192.168.1.1'
  }
});

// All of this data will be available in the `jsonPayload` field in GCP Logging.
```

---

## 🛠 Advanced Patterns

### Child Loggers
Create a logger with bound context for a specific request or module. All logs emitted by this child will automatically have the bound metadata.

```typescript
// Good for passing down to functions or classes
const requestLogger = logger.child({ requestId: 'req-123', userId: 'user-456' });

requestLogger.info('Fetching user profile'); 
// Output includes: { requestId: 'req-123', userId: 'user-456', message: '...' }
```

### Operation Tracking
Wrap async operations to automatically log their duration, success state, and any errors. This is excellent for monitoring performance and SLA.

```typescript
const result = await logger.withOperation(
  'process-payment', // Operation Name
  async () => {
    return await paymentGateway.charge(token);
  },
  { amount: 500, currency: 'USD' } // Additional Context
);

// Automagically logs:
// 1. "Operation started: process-payment"
// 2. "Operation completed: process-payment" { durationMs: 154.2, status: 'success' }
// OR
// 3. "Operation failed: process-payment" { durationMs: 89.1, status: 'failed', error: '...' }
```

---

## 🔄 Migration Guide

Replace your standard console methods with the new logger.

| Standard `console` | Replacement | Benefit |
|-------------------|-------------|---------|
| `console.log('msg')` | `logger.info('msg')` | Adds timestamp, service context, JSON structure. |
| `console.error(err)` | `logger.error('msg', err)` | Captures stack trace correctly in a `jsonPayload`. |
| `console.warn('msg')` | `logger.warn('msg')` | Sets `severity: WARNING` for GCP filtering. |
| `console.debug('msg')` | `logger.debug('msg')` | Can be toggled off in production via `LOG_LEVEL`. |

**Don't do this:**
❌ `logger.info('User ' + userId + ' logged in')` - Hard to search.

**Do this:**
✅ `logger.info('User logged in', { userId })` - Easy to search `jsonPayload.userId = "..."` in GCP.

---

## ☁️ Google Cloud Logging Integration

This system is pre-configured to output logs in a format that GCP understands natively.

### 1. Severity Levels
GCP uses specific severity strings. The logger maps them automatically:
- `logger.error` -> **ERROR** (Triggers Error Reporting in GCP)
- `logger.warn` -> **WARNING**
- `logger.info` -> **INFO**
- `logger.debug` -> **DEBUG**

### 2. Search Queries
Once deployed to Vercel/GCP, you can query your logs in the **GCP Logs Explorer**:

**Find all errors in the payment service:**
```
severity="ERROR"
jsonPayload.serviceContext.service="payment-service"
```

**Find all slow database operations (>500ms):**
```
jsonPayload.operation="database-query"
jsonPayload.durationMs > 500
```

**Find logs for a specific user:**
```
jsonPayload.userId="user_12345"
```

---

## 📂 File Structure

- `lib/logger.ts`: Core Winston configuration, custom formatters, and TypeScript classes.
- `lib/actions/demo-actions.ts`: Server Actions demonstrating usage.
- `components/LoggingDemo.tsx`: detailed UI component showing real-time log simulation.
- `app/demo/page.tsx`: Route for the demo.

## 🤝 Contributing

1. Always define new semantic logging fields in the `LogContext` interface in `lib/logger.ts`.
2. Ensure no sensitive PII (Passwords, Tokens) is logged.

# Logging Infrastructure

This project uses two different logging systems optimized for their respective environments:
- **Frontend (React/Vite)**: `loglevel` with `loglevel-plugin-prefix`
- **Backend (Node.js/Hardhat)**: `winston`

Both systems provide structured logging with support for log levels, timestamps, and grouped logging capabilities.

---

## Frontend Logging (loglevel)

### Location
`/code/frontend/src/utils/logger.js`

### Features
- Lightweight logging library compatible with browser environments
- Timestamp and level prefixes via `loglevel-plugin-prefix`
- Environment-aware log levels (debug in development, info in production)
- Grouped logging with visual markers

### Usage

#### Basic Logging

```javascript
import logger from './utils/logger.js';

// Log at different levels
logger.trace('Detailed trace information');
logger.debug('Debug information for development');
logger.info('General informational messages');
logger.warn('Warning messages');
logger.error('Error messages');
```

#### Example Output
```
[12:34:56] INFO: App component mounted
[12:34:57] DEBUG: Count changed to: 1
```

#### Grouped Logging

```javascript
import logger, { logGroup } from './utils/logger.js';

logGroup('Counter interaction', () => {
  logger.info('Button clicked');
  logger.debug('Previous count: 0');
  logger.debug('New count: 1');
});
```

#### Example Output
```
[12:34:57] INFO: ┌─ Counter interaction ─────
[12:34:57] INFO: Button clicked
[12:34:57] DEBUG: Previous count: 0
[12:34:57] DEBUG: New count: 1
[12:34:57] INFO: └─ End Counter interaction ─────
```

### Configuration

#### Development Mode
By default, the logger is set to `debug` level in development:
```bash
npm run dev  # Uses debug level automatically
```

#### Production Mode
In production builds, the logger uses `info` level:
```bash
npm run build  # Uses info level automatically
```

#### Custom Log Level
To override the log level during development, set it programmatically:
```javascript
import logger from './utils/logger.js';

logger.setLevel('trace');  // Show all logs
logger.setLevel('warn');   // Show only warnings and errors
```

---

## Backend Logging (winston)

### Location
`/code/scripts/utils/logger.ts`

### Features
- Structured logging with colorized output
- Environment-aware log levels (debug in development, info in production)
- Indented grouped logging for visual hierarchy
- Support for both synchronous and asynchronous callbacks

### Usage

#### Basic Logging

```typescript
import logger from './utils/logger.js';

// Log at different levels
logger.debug('Debug information');
logger.info('General information');
logger.warn('Warning message');
logger.error('Error message');
```

#### Example Output
```
info: Sending transaction using the OP chain type
```

#### Grouped Logging

```typescript
import logger, { logGroup } from './utils/logger.js';

await logGroup('Transaction Preparation', async () => {
  logger.info(`Sending 1 wei from ${address} to itself`);

  const l1Gas = await estimateGas();
  logger.info(`Estimated L1 gas: ${l1Gas}`);
});
```

#### Example Output
```
info: ┌─ Transaction Preparation
  info: Sending 1 wei from 0x1234... to itself
  info: Estimated L1 gas: 21000
info: └─ Transaction Preparation
```

### Configuration

#### Development Mode
Set `NODE_ENV=development` to enable debug-level logging:
```bash
NODE_ENV=development npx hardhat run scripts/send-op-tx.ts
```

#### Production Mode
By default or with `NODE_ENV=production`, only info and above are logged:
```bash
npx hardhat run scripts/send-op-tx.ts
```

---

## Log Levels

Both logging systems support the following log levels (in order of verbosity):

| Level   | When to Use | Frontend | Backend |
|---------|-------------|----------|---------|
| `trace` | Extremely detailed diagnostic information | ✅ | ❌ |
| `debug` | Detailed information for debugging during development | ✅ | ✅ |
| `info`  | General informational messages about application flow | ✅ | ✅ |
| `warn`  | Warning messages for potentially problematic situations | ✅ | ✅ |
| `error` | Error messages for serious problems | ✅ | ✅ |

### When to Use Each Level

#### `debug`
Use for detailed information that is useful during development but not needed in production:
```javascript
logger.debug(`State updated: ${JSON.stringify(newState)}`);
logger.debug(`API response time: ${duration}ms`);
```

#### `info`
Use for significant application events and user actions:
```javascript
logger.info('User logged in');
logger.info('Transaction submitted successfully');
logger.info('Component mounted');
```

#### `warn`
Use for unexpected situations that don't prevent operation:
```javascript
logger.warn('API rate limit approaching');
logger.warn('Deprecated function called');
```

#### `error`
Use for errors and exceptions:
```javascript
logger.error('Failed to fetch user data', error);
logger.error('Transaction reverted');
```

---

## logGroup Usage Examples

### Frontend (Synchronous)

```javascript
import logger, { logGroup } from './utils/logger.js';

function handleFormSubmit(formData) {
  logGroup('Form Submission', () => {
    logger.info('Form submitted');
    logger.debug(`Form data: ${JSON.stringify(formData)}`);

    const validation = validateForm(formData);
    logger.debug(`Validation result: ${validation.isValid}`);
  });

  // Continue with form processing...
}
```

### Backend (Asynchronous)

```typescript
import logger, { logGroup } from './utils/logger.js';

async function processTransaction() {
  await logGroup('Transaction Processing', async () => {
    logger.info('Starting transaction');

    const receipt = await sendTransaction();
    logger.info(`Transaction hash: ${receipt.hash}`);

    await waitForConfirmation(receipt.hash);
    logger.info('Transaction confirmed');
  });
}
```

### Nested Groups (Backend)

```typescript
await logGroup('Full Transaction Flow', async () => {
  logger.info('Starting full flow');

  await logGroup('Preparation', async () => {
    logger.info('Estimating gas');
    const gas = await estimateGas();
    logger.info(`Gas estimate: ${gas}`);
  });

  await logGroup('Execution', async () => {
    logger.info('Sending transaction');
    await sendTx();
    logger.info('Transaction sent');
  });
});
```

Output:
```
info: ┌─ Full Transaction Flow
  info: Starting full flow
  info: ┌─ Preparation
    info: Estimating gas
    info: Gas estimate: 21000
  info: └─ Preparation
  info: ┌─ Execution
    info: Sending transaction
    info: Transaction sent
  info: └─ Execution
info: └─ Full Transaction Flow
```

---

## Migration Guide

### From console.log to logger

#### Frontend Migration

**Before:**
```javascript
console.log('Component mounted');
console.log('Count:', count);
console.group('User Action');
console.log('Button clicked');
console.log('Value:', value);
console.groupEnd();
```

**After:**
```javascript
import logger, { logGroup } from './utils/logger.js';

logger.info('Component mounted');
logger.debug(`Count: ${count}`);

logGroup('User Action', () => {
  logger.info('Button clicked');
  logger.debug(`Value: ${value}`);
});
```

#### Backend Migration

**Before:**
```typescript
console.log("Sending transaction");
console.log(`Address: ${address}`);
console.log("Transaction complete");
```

**After:**
```typescript
import logger from './utils/logger.js';

logger.info("Sending transaction");
logger.info(`Address: ${address}`);
logger.info("Transaction complete");
```

### Migration Checklist

- [ ] Replace `console.log()` with `logger.info()` or `logger.debug()`
- [ ] Replace `console.warn()` with `logger.warn()`
- [ ] Replace `console.error()` with `logger.error()`
- [ ] Replace `console.group()` / `console.groupEnd()` with `logGroup(name, callback)`
- [ ] Use template literals (backticks) instead of comma-separated arguments
- [ ] Import logger at the top of each file
- [ ] For backend, use `.js` extension when importing: `'./utils/logger.js'`
- [ ] For backend, await `logGroup()` calls when callbacks are async

### Common Patterns

#### Logging with Variables

**Before:**
```javascript
console.log('User', userId, 'performed action', action);
```

**After:**
```javascript
logger.info(`User ${userId} performed action ${action}`);
```

#### Error Logging

**Before:**
```javascript
console.error('Failed:', error.message);
```

**After:**
```javascript
logger.error(`Failed: ${error.message}`);
// Or with full error object
logger.error('Failed', error);
```

#### Conditional Logging

**Before:**
```javascript
if (debug) {
  console.log('Debug info:', data);
}
```

**After:**
```javascript
logger.debug(`Debug info: ${JSON.stringify(data)}`);
// Automatically filtered based on log level
```

---

## Development Tips

### Viewing Debug Logs in Development

**Frontend:**
```bash
# Debug logs are enabled by default in development
npm run dev
```

**Backend:**
```bash
# Set NODE_ENV to development
NODE_ENV=development npx hardhat run scripts/your-script.ts
```

### Temporarily Increasing Log Verbosity

**Frontend:**
Open browser console and run:
```javascript
log.setLevel('trace');  // Show all logs
```

**Backend:**
Modify the logger configuration temporarily:
```typescript
// In logger.ts
const logger = winston.createLogger({
  level: 'debug',  // Force debug level
  // ...
});
```

### Silencing Logs in Tests

**Frontend:**
```javascript
import logger from './utils/logger.js';
logger.setLevel('silent');
```

**Backend:**
```typescript
// Set NODE_ENV=test to use info level or higher
// Or modify logger configuration for test environment
```

---

## Best Practices

1. **Use appropriate log levels**: Don't use `info` for everything. Use `debug` for detailed information and `info` for significant events.

2. **Include context**: Always include relevant context in log messages:
   ```javascript
   logger.info(`Transaction ${txHash} confirmed in block ${blockNumber}`);
   ```

3. **Group related operations**: Use `logGroup` to group related log messages:
   ```javascript
   logGroup('API Request', () => {
     logger.info(`Requesting ${endpoint}`);
     logger.debug(`Headers: ${JSON.stringify(headers)}`);
   });
   ```

4. **Avoid logging sensitive data**: Never log passwords, private keys, or other sensitive information:
   ```javascript
   // ❌ Bad
   logger.debug(`User credentials: ${username}:${password}`);

   // ✅ Good
   logger.debug(`User authenticated: ${username}`);
   ```

5. **Use template literals**: Prefer template literals over string concatenation:
   ```javascript
   // ❌ Bad
   logger.info('User ' + userId + ' logged in');

   // ✅ Good
   logger.info(`User ${userId} logged in`);
   ```

6. **Log exceptions with context**: When logging errors, include context about what failed:
   ```javascript
   logger.error(`Failed to fetch user ${userId}: ${error.message}`);
   ```

7. **Await async logGroups**: Always await `logGroup` calls in backend code when callbacks are async:
   ```typescript
   // ❌ Bad
   logGroup('Async Operation', async () => { await doSomething(); });

   // ✅ Good
   await logGroup('Async Operation', async () => { await doSomething(); });
   ```

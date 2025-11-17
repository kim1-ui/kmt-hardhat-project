import log from 'loglevel';
import prefix from 'loglevel-plugin-prefix';

// Configure the prefix plugin with custom format: [TIMESTAMP] LEVEL:
prefix.reg(log);
prefix.apply(log, {
  format(level, name, timestamp) {
    return `[${timestamp}] ${level}:`;
  },
});

// Set default log level based on environment
// info for production, debug for development
const logLevel = import.meta.env.MODE === 'production' ? 'info' : 'debug';
log.setLevel(logLevel);

/**
 * Helper function to mimic console.group behavior
 * Logs a start marker, executes callback, then logs an end marker
 *
 * @param {string} name - The name of the log group
 * @param {Function} callback - The callback function to execute within the group
 */
export function logGroup(name, callback) {
  log.info(`┌─ ${name} ─────`);
  try {
    callback();
  } finally {
    log.info(`└─ End ${name} ─────`);
  }
}

// Export the configured logger instance
export default log;

/**
 * Type definitions for the frontend logger utility
 * Provides TypeScript support for loglevel-based logging with grouping capabilities
 */

/**
 * Logger interface matching the loglevel API
 * Provides standard logging methods with level-based filtering
 */
export interface Logger {
  /**
   * Output trace message
   * @param msg - The message or data to log
   */
  trace(msg: any, ...args: any[]): void;

  /**
   * Output debug message
   * @param msg - The message or data to log
   */
  debug(msg: any, ...args: any[]): void;

  /**
   * Output info message
   * @param msg - The message or data to log
   */
  info(msg: any, ...args: any[]): void;

  /**
   * Output warning message
   * @param msg - The message or data to log
   */
  warn(msg: any, ...args: any[]): void;

  /**
   * Output error message
   * @param msg - The message or data to log
   */
  error(msg: any, ...args: any[]): void;

  /**
   * Set the logging level
   * @param level - The log level ('trace' | 'debug' | 'info' | 'warn' | 'error')
   */
  setLevel(level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | number): void;

  /**
   * Get the current logging level
   * @returns The current log level
   */
  getLevel(): number;

  /**
   * Enable all logging (set level to trace)
   */
  enableAll(): void;

  /**
   * Disable all logging
   */
  disableAll(): void;
}

/**
 * Helper function to create grouped log output
 * Logs a start marker, executes the callback, then logs an end marker
 *
 * @param name - The name of the log group
 * @param callback - The callback function to execute within the group
 */
export function logGroup(name: string, callback: () => void): void;

/**
 * The configured logger instance with loglevel API
 * Default export provides the main logger object
 */
declare const logger: Logger;
export default logger;

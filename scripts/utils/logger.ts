import winston from 'winston';

// Track indentation level for grouped logging
let indentLevel = 0;
const INDENT_SPACES = 2;

// Custom format that supports grouping with indentation
const groupFormat = winston.format.printf(({ level, message }) => {
  const indent = ' '.repeat(indentLevel * INDENT_SPACES);
  return `${indent}${level}: ${message}`;
});

// Configure winston logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.simple(),
    groupFormat
  ),
  transports: [
    new winston.transports.Console()
  ]
});

/**
 * Execute a callback within a named logging group with indentation
 * @param name - The name of the group to display
 * @param callback - The function to execute within the group context
 */
export async function logGroup(
  name: string,
  callback: () => void | Promise<void>
): Promise<void> {
  logger.info(`┌─ ${name}`);
  indentLevel++;

  try {
    await callback();
  } finally {
    indentLevel--;
    logger.info(`└─ ${name}`);
  }
}

export default logger;

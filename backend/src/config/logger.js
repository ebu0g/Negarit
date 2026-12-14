const winston = require('winston');
const morgan = require('morgan');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ level, message, timestamp }) => `${timestamp} ${level}: ${message}`)
  ),
  transports: [new winston.transports.Console()],
});

const morganMiddleware = morgan('combined', {
  stream: { write: (message) => logger.info(message.trim()) },
});

module.exports = { logger, morganMiddleware };

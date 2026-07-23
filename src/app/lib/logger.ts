import winston from "winston"
import DailyRotateFile from "winston-daily-rotate-file"

/**
 * Logger
 * @description Logger for the application
 * @returns {Logger}
 
{
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6
}
*/

const transport: DailyRotateFile = new DailyRotateFile({
  level: process.env.ENV === "production" ? "warn" : "info",
  filename: "logs/app.log",
  datePattern: "YYYY-MM-DD",
  zippedArchive: true,
  maxSize: "20m",
  maxFiles: "14d",
  json: true,
})

const options = {
  console: {
    level: "info",
    handleExceptions: true,
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple(),
    ),
  },
}

const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.errors({ stack: true }),
    winston.format.timestamp(),
    winston.format.splat(),
    winston.format.json(),
    winston.format.printf((info) => {
      if (typeof info.message === "object") {
        info.message = JSON.stringify(info.message, null, 2)
      }

      return `Time: ${info.timestamp} ${info.level}: ${info.message}`
    }),
  ),
  transports: [transport, new winston.transports.Console(options.console)],
  exitOnError: false,
})

export { logger }

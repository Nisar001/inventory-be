import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class LoggerService extends Logger {
  debug(message: string, context?: string): void {
    super.debug(message, context);
  }

  error(message: string, trace?: string, context?: string): void {
    super.error(message, trace, context);
  }

  log(message: string, context?: string): void {
    super.log(message, context);
  }

  warn(message: string, context?: string): void {
    super.warn(message, context);
  }

  verbose(message: string, context?: string): void {
    super.verbose(message, context);
  }

  logApiCall(
    method: string,
    endpoint: string,
    statusCode: number,
    responseTime: string,
    userId?: string,
  ): void {
    this.log(
      `${method} ${endpoint} - ${statusCode} - ${responseTime}ms${userId ? ` - ${userId}` : ""}`,
      "API",
    );
  }

  logError(error: Error, context: string, additionalInfo?: Record<string, any>): void {
    const errorMessage = `${error.message}${
      additionalInfo ? ` - ${JSON.stringify(additionalInfo)}` : ""
    }`;
    this.error(errorMessage, error.stack, context);
  }

  logDatabaseOperation(operation: string, collection: string, duration: number): void {
    this.log(`DB Operation: ${operation} on ${collection} - ${duration}ms`, "Database");
  }
}

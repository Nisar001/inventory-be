import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus, Logger } from "@nestjs/common";
import { Response } from "express";
import { MongoError } from "mongodb";

/**
 * MongoDB specific exception handling
 */
@Catch(MongoError)
export class MongoExceptionFilter implements ExceptionFilter {
  private logger = new Logger(MongoExceptionFilter.name);

  catch(exception: MongoError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Database operation failed";
    let code = "DB_ERROR";

    // Handle specific MongoDB errors
    if (exception.code === 11000) {
      // Duplicate key error
      status = HttpStatus.CONFLICT;
      code = "DUPLICATE_RECORD";
      const field = Object.keys((exception as any).keyPattern || {})[0];
      message = `Record with this ${field} already exists`;
    } else if (exception.code === 13435) {
      // Bulk write error
      status = HttpStatus.BAD_REQUEST;
      code = "BULK_WRITE_ERROR";
      message = "Bulk operation failed";
    } else if (exception.name === "CastError") {
      status = HttpStatus.BAD_REQUEST;
      code = "INVALID_ID_FORMAT";
      message = "Invalid ID format";
    } else if (exception.name === "ValidationError") {
      status = HttpStatus.BAD_REQUEST;
      code = "VALIDATION_ERROR";
      message = "Document validation failed";
    }

    this.logger.error(`MongoDB Error: ${message}`, {
      code: exception.code,
      message: exception.message,
      stack: exception.stack,
    });

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        details: process.env.NODE_ENV === "development" ? exception.message : undefined,
      },
      meta: {
        timestamp: new Date().toISOString(),
        path: ctx.getRequest().url,
      },
    });
  }
}

/**
 * Advanced HTTP exception filter
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private logger = new Logger(AllExceptionsFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let code = "INTERNAL_ERROR";
    let details: any = undefined;

    // Handle HTTP exceptions
    if (exception.getStatus) {
      status = exception.getStatus();
      message = exception.message || "Error";
      code = exception.code || "HTTP_ERROR";

      // Handle validation errors
      if (exception.response?.message && Array.isArray(exception.response.message)) {
        details = exception.response.message;
        code = "VALIDATION_ERROR";
      }
    }
    // Handle custom application exceptions
    else if (exception.statusCode) {
      status = exception.statusCode;
      message = exception.message;
      code = exception.code || "APP_ERROR";
    }

    this.logger.error(`Exception caught: ${code} - ${message}`, exception.stack);

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        details: process.env.NODE_ENV === "development" ? details : undefined,
      },
      meta: {
        timestamp: new Date().toISOString(),
        path: request.url,
        method: request.method,
      },
    });
  }
}

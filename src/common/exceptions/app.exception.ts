export class AppException extends Error {
  constructor(
    public message: string,
    public code: string,
    public statusCode: number = 500,
    public data?: any,
  ) {
    super(message);
    this.name = "AppException";
  }
}

export class ValidationException extends AppException {
  constructor(message: string, data?: any) {
    super(message, "VALIDATION_ERROR", 400, data);
    this.name = "ValidationException";
  }
}

export class UnauthorizedException extends AppException {
  constructor(message: string = "Unauthorized") {
    super(message, "UNAUTHORIZED", 401);
    this.name = "UnauthorizedException";
  }
}

export class ForbiddenException extends AppException {
  constructor(message: string = "Forbidden") {
    super(message, "FORBIDDEN", 403);
    this.name = "ForbiddenException";
  }
}

export class NotFoundException extends AppException {
  constructor(message: string = "Not Found", data?: any) {
    super(message, "NOT_FOUND", 404, data);
    this.name = "NotFoundException";
  }
}

export class ConflictException extends AppException {
  constructor(message: string, data?: any) {
    super(message, "CONFLICT", 409, data);
    this.name = "ConflictException";
  }
}

export class InternalServerException extends AppException {
  constructor(message: string = "Internal Server Error") {
    super(message, "INTERNAL_SERVER_ERROR", 500);
    this.name = "InternalServerException";
  }
}

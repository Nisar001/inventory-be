import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import mongoSanitize from "express-mongo-sanitize";

@Injectable()
export class SanitizationMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    mongoSanitize()(req, res, next);
  }
}

@Injectable()
export class TrimMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction): void {
    if (req.body) {
      this.trimStrings(req.body);
    }
    next();
  }

  private trimStrings(obj: any): void {
    if (typeof obj === "string") {
      obj = obj.trim();
      return;
    }
    if (Array.isArray(obj)) {
      obj.forEach((item) => this.trimStrings(item));
    } else if (typeof obj === "object" && obj !== null) {
      Object.keys(obj).forEach((key) => {
        if (typeof obj[key] === "string") {
          obj[key] = obj[key].trim();
        } else if (typeof obj[key] === "object") {
          this.trimStrings(obj[key]);
        }
      });
    }
  }
}

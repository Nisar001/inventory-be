import * as bcrypt from "bcryptjs";
import { ConfigService } from "@nestjs/config";

export class PasswordHelper {
  static async hash(password: string, configService: ConfigService): Promise<string> {
    const rounds = configService.get<number>("BCRYPT_ROUNDS", 10);
    return await bcrypt.hash(password, rounds);
  }

  static async compare(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  static generateRandomPassword(length: number = 12): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  static validatePasswordStrength(password: string): {
    isStrong: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (password.length < 8) {
      issues.push("Password must be at least 8 characters long");
    }
    if (!/[A-Z]/.test(password)) {
      issues.push("Password must contain at least one uppercase letter");
    }
    if (!/[a-z]/.test(password)) {
      issues.push("Password must contain at least one lowercase letter");
    }
    if (!/[0-9]/.test(password)) {
      issues.push("Password must contain at least one digit");
    }
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      issues.push("Password must contain at least one special character");
    }

    return {
      isStrong: issues.length === 0,
      issues,
    };
  }
}

export class PaginationHelper {
  static calculatePagination(page: number, limit: number): { skip: number; take: number } {
    const validPage = Math.max(1, page || 1);
    const validLimit = Math.min(Math.max(1, limit || 20), 100);
    const skip = (validPage - 1) * validLimit;

    return { skip, take: validLimit };
  }

  static buildPaginationResponse(data: any[], total: number, page: number, limit: number): any {
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }
}

export class DateHelper {
  static startOfDay(date: Date): Date {
    const newDate = new Date(date);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
  }

  static endOfDay(date: Date): Date {
    const newDate = new Date(date);
    newDate.setHours(23, 59, 59, 999);
    return newDate;
  }

  static startOfMonth(date: Date): Date {
    const newDate = new Date(date);
    newDate.setDate(1);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
  }

  static endOfMonth(date: Date): Date {
    const newDate = new Date(date);
    newDate.setMonth(newDate.getMonth() + 1);
    newDate.setDate(0);
    newDate.setHours(23, 59, 59, 999);
    return newDate;
  }

  static diffInDays(date1: Date, date2: Date): number {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  static isExpired(expiryDate: Date): boolean {
    return expiryDate < new Date();
  }
}

export class StringHelper {
  static generateSKU(prefix: string): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  static generateInvoiceNumber(prefix: string, sequence: number): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const paddedSequence = String(sequence).padStart(6, "0");
    return `${prefix}-${year}${month}-${paddedSequence}`;
  }

  static generateUUID(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  static slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  static capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  static truncate(text: string, length: number, suffix: string = "..."): string {
    if (text.length <= length) return text;
    return text.substring(0, length - suffix.length) + suffix;
  }
}

export class ObjectHelper {
  static removeNullValues(obj: any): any {
    if (Array.isArray(obj)) {
      return obj.map((item) => this.removeNullValues(item));
    } else if (obj !== null && typeof obj === "object") {
      return Object.keys(obj).reduce((result, key) => {
        const value = obj[key];
        if (value !== null && value !== undefined) {
          result[key] = this.removeNullValues(value);
        }
        return result;
      }, {} as any);
    }
    return obj;
  }

  static pickProperties(obj: any, keys: string[]): any {
    return keys.reduce((result, key) => {
      if (key in obj) {
        result[key] = obj[key];
      }
      return result;
    }, {} as any);
  }

  static omitProperties(obj: any, keys: string[]): any {
    return Object.keys(obj)
      .filter((key) => !keys.includes(key))
      .reduce((result, key) => {
        result[key] = obj[key];
        return result;
      }, {} as any);
  }

  static deepClone(obj: any): any {
    if (obj === null || typeof obj !== "object") return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map((item) => this.deepClone(item));
    if (obj instanceof Object) {
      const clonedObj = {} as any;
      for (const key in obj) {
        clonedObj[key] = this.deepClone(obj[key]);
      }
      return clonedObj;
    }
  }
}

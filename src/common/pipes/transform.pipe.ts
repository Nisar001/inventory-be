import { Injectable, PipeTransform, BadRequestException } from "@nestjs/common";

@Injectable()
export class ParseIntPipe implements PipeTransform {
  transform(value: string): number {
    const intValue = parseInt(value, 10);
    if (isNaN(intValue)) {
      throw new BadRequestException(`${value} is not a valid integer`);
    }
    return intValue;
  }
}

@Injectable()
export class ParseBoolPipe implements PipeTransform {
  transform(value: string | boolean): boolean {
    if (typeof value === "boolean") {
      return value;
    }
    if (value === "true" || value === "1") {
      return true;
    }
    if (value === "false" || value === "0") {
      return false;
    }
    throw new BadRequestException(`${value} is not a valid boolean`);
  }
}

@Injectable()
export class TrimStringPipe implements PipeTransform {
  transform(value: any): any {
    if (typeof value === "string") {
      return value.trim();
    }
    if (typeof value === "object" && value !== null) {
      for (const key in value) {
        if (typeof value[key] === "string") {
          value[key] = value[key].trim();
        }
      }
    }
    return value;
  }
}

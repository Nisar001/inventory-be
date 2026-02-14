import { IsString, IsNumber, IsEnum, IsOptional, IsDate, Min, MinLength } from "class-validator";
import { Type } from "class-transformer";

export enum ExpenseCategory {
  SALARY = "salary",
  RENT = "rent",
  UTILITIES = "utilities",
  SUPPLIES = "supplies",
  EQUIPMENT = "equipment",
  MAINTENANCE = "maintenance",
  ADVERTISING = "advertising",
  TRANSPORTATION = "transportation",
  INSURANCE = "insurance",
  MISCELLANEOUS = "miscellaneous",
}

export enum ExpenseStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  PAID = "paid",
}

export class CreateExpenseDto {
  @IsString()
  @MinLength(3)
  description: string;

  @IsEnum(ExpenseCategory)
  category: ExpenseCategory;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsEnum(ExpenseStatus)
  @IsOptional()
  status?: ExpenseStatus = ExpenseStatus.PENDING;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expenseDate?: Date;

  @IsString()
  @IsOptional()
  vendor?: string;

  @IsString()
  @IsOptional()
  invoiceNumber?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsOptional()
  attachments?: string[]; // File paths or URLs
}

import { IsString, IsNumber, IsEnum, IsOptional, IsDate, MinLength, Min } from "class-validator";
import { Type } from "class-transformer";

export enum PaymentStatus {
  PENDING = "pending",
  COMPLETED = "completed",
  FAILED = "failed",
  CANCELLED = "cancelled",
  REFUNDED = "refunded",
}

export enum PaymentMethod {
  CASH = "cash",
  CHECK = "check",
  CREDIT_CARD = "credit_card",
  DEBIT_CARD = "debit_card",
  BANK_TRANSFER = "bank_transfer",
  DIGITAL_WALLET = "digital_wallet",
  OTHER = "other",
}

export class CreatePaymentDto {
  @IsString()
  @MinLength(3)
  referenceNumber: string;

  @IsString()
  invoiceId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsEnum(PaymentStatus)
  @IsOptional()
  status?: PaymentStatus = PaymentStatus.PENDING;

  @IsDate()
  @Type(() => Date)
  paymentDate: Date;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  transactionId?: string;

  @IsOptional()
  metadata?: Record<string, any>;
}

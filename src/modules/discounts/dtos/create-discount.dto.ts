import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  Min,
  Max,
  MinLength,
} from "class-validator";

export enum DiscountType {
  PERCENTAGE = "percentage",
  FIXED_AMOUNT = "fixed_amount",
  BUY_X_GET_Y = "buy_x_get_y",
}

export enum DiscountStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  EXPIRED = "expired",
}

export class CreateDiscountDto {
  @IsString()
  @MinLength(3)
  code: string;

  @IsString()
  @MinLength(5)
  description: string;

  @IsEnum(DiscountType)
  discountType: DiscountType;

  @IsNumber()
  @Min(0)
  value: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  maxDiscount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minPurchase?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  usageLimit?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;

  @IsString()
  @IsOptional()
  applicableOnProducts?: string[]; // Product IDs

  @IsString()
  @IsOptional()
  applicableOnCategories?: string[]; // Category IDs

  @IsString()
  @IsOptional()
  applicableOnCustomers?: string[]; // Customer IDs

  @IsOptional()
  startDate?: Date;

  @IsOptional()
  endDate?: Date;
}

import { IsString, IsNumber, IsOptional, IsBoolean, IsEnum, Min, MinLength } from "class-validator";

export enum PricingType {
  STANDARD = "standard",
  TIERED = "tiered",
  DYNAMIC = "dynamic",
  PROMOTIONAL = "promotional",
}

export class CreatePricingDto {
  @IsString()
  @MinLength(3)
  productId: string;

  @IsNumber()
  @Min(0)
  basePrice: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  costPrice?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minMargin?: number; // Minimum margin percentage

  @IsNumber()
  @IsOptional()
  @Min(0)
  maxPrice?: number; // Maximum allowed price

  @IsNumber()
  @IsOptional()
  @Min(0)
  minPrice?: number; // Minimum allowed price

  @IsEnum(PricingType)
  @IsOptional()
  pricingType?: PricingType = PricingType.STANDARD;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;

  @IsOptional()
  tieredPricing?: TierPricing[]; // For tiered pricing

  @IsOptional()
  metadata?: Record<string, any>;
}

export class UpdatePricingDto {
  @IsNumber()
  @IsOptional()
  @Min(0)
  basePrice?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  costPrice?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minMargin?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  maxPrice?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minPrice?: number;

  @IsEnum(PricingType)
  @IsOptional()
  pricingType?: PricingType;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsOptional()
  tieredPricing?: TierPricing[];

  @IsOptional()
  metadata?: Record<string, any>;
}

export class TierPricing {
  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  discount?: number; // Discount percentage
}

export class BulkPricingUpdateDto {
  @IsString()
  @IsOptional()
  categoryId?: string; // Update all in category

  @IsString()
  @IsOptional()
  supplierId?: string; // Update all from supplier

  @IsNumber()
  @Min(0)
  @Min(0)
  adjustmentPercentage?: number; // +/- percentage to adjust

  @IsNumber()
  @IsOptional()
  @Min(0)
  newBasePrice?: number; // Set all to this price
}

import { IsString, IsNumber, IsOptional, IsBoolean, Min, Max, MinLength } from "class-validator";

export class CreateTaxDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  rate: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;

  @IsBoolean()
  @IsOptional()
  isCompound?: boolean = false;

  @IsString()
  @IsOptional()
  applicableOn?: string; // 'sales', 'purchases', 'both'

  @IsNumber()
  @IsOptional()
  @Min(0)
  minAmount?: number;
}

export class UpdateTaxDto {
  @IsString()
  @IsOptional()
  @MinLength(3)
  name?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  rate?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isCompound?: boolean;

  @IsString()
  @IsOptional()
  applicableOn?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minAmount?: number;
}

export class CalculateTaxDto {
  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsOptional()
  taxId?: string;

  @IsString()
  @IsOptional()
  taxName?: string;

  @IsBoolean()
  @IsOptional()
  includeInclusive?: boolean = false;
}

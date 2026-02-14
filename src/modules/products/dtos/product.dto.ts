import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsMongoId,
  IsNumber,
  IsEnum,
} from "class-validator";

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  sku: string;

  @IsString()
  @IsOptional()
  barcode?: string;

  @IsMongoId()
  @IsNotEmpty()
  category: string;

  @IsMongoId()
  @IsOptional()
  brand?: string;

  @IsNumber()
  @IsOptional()
  costPrice?: number;

  @IsNumber()
  @IsOptional()
  sellingPrice?: number;

  @IsNumber()
  @IsOptional()
  wholesalePrice?: number;

  @IsString()
  @IsOptional()
  @IsEnum(["piece", "dozen", "packet", "box", "carton", "kg", "liter"])
  unit?: string;

  @IsArray()
  @IsOptional()
  variants?: Array<{ size: string; color: string; variant: string }>;

  @IsNumber()
  @IsOptional()
  reorderLevel?: number;

  @IsString()
  @IsOptional()
  productType?: string;

  @IsString()
  @IsOptional()
  material?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];
}

export class UpdateProductDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  costPrice?: number;

  @IsNumber()
  @IsOptional()
  sellingPrice?: number;

  @IsNumber()
  @IsOptional()
  wholesalePrice?: number;

  @IsNumber()
  @IsOptional()
  reorderLevel?: number;

  @IsArray()
  @IsOptional()
  variants?: Array<{ size: string; color: string; variant: string }>;

  @IsString()
  @IsOptional()
  material?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];
}

export class ProductResponseDto {
  id: string;
  name: string;
  description?: string;
  sku: string;
  barcode?: string;
  category: string;
  brand?: string;
  pricing: Record<string, number>;
  unit: string;
  variants: Array<{ size: string; color: string; variant: string }>;
  reorderLevel: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

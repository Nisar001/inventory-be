import { IsString, IsOptional, IsEnum } from "class-validator";

export enum AuditAction {
  CREATE = "create",
  READ = "read",
  UPDATE = "update",
  DELETE = "delete",
  LOGIN = "login",
  LOGOUT = "logout",
  EXPORT = "export",
  IMPORT = "import",
  APPROVE = "approve",
  REJECT = "reject",
}

export enum AuditResourceType {
  PRODUCT = "product",
  CATEGORY = "category",
  BRAND = "brand",
  SUPPLIER = "supplier",
  CUSTOMER = "customer",
  USER = "user",
  PAYMENT = "payment",
  INVOICE = "invoice",
  PURCHASE = "purchase",
  SALE = "sale",
  DISCOUNT = "discount",
  TAX = "tax",
  PRICING = "pricing",
  WAREHOUSE = "warehouse",
  INVENTORY = "inventory",
  EXPENSE = "expense",
  ROLE = "role",
}

export class AuditLogResponseDto {
  @IsString()
  _id: string;

  @IsString()
  userId: string;

  @IsString()
  userName: string;

  @IsEnum(AuditAction)
  action: AuditAction;

  @IsEnum(AuditResourceType)
  resourceType: AuditResourceType;

  @IsString()
  resourceId: string;

  @IsOptional()
  changes?: Record<string, any>;

  @IsOptional()
  oldValues?: Record<string, any>;

  @IsOptional()
  newValues?: Record<string, any>;

  @IsOptional()
  metadata?: Record<string, any>;

  @IsString()
  timestamp: string;

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;
}

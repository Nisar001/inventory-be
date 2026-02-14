import { IsString, IsOptional, IsEnum } from "class-validator";

export enum ReportType {
  SALES = "sales",
  PURCHASES = "purchases",
  INVENTORY = "inventory",
  REVENUE = "revenue",
  PROFIT_LOSS = "profit_loss",
  EXPENSES = "expenses",
  CUSTOMER_ANALYSIS = "customer_analysis",
  PRODUCT_PERFORMANCE = "product_performance",
  WAREHOUSE_STOCK = "warehouse_stock",
  TAX_SUMMARY = "tax_summary",
  PAYMENT_SUMMARY = "payment_summary",
  DISCOUNT_ANALYSIS = "discount_analysis",
}

export enum ReportFormat {
  JSON = "json",
  PDF = "pdf",
  EXCEL = "excel",
  CSV = "csv",
}

export class GenerateReportDto {
  @IsEnum(ReportType)
  reportType: ReportType;

  @IsEnum(ReportFormat)
  @IsOptional()
  format?: ReportFormat = ReportFormat.JSON;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;

  @IsString()
  @IsOptional()
  warehouseId?: string;

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsString()
  @IsOptional()
  customerId?: string;

  @IsOptional()
  groupBy?: "daily" | "weekly" | "monthly" | "yearly";

  @IsOptional()
  filters?: Record<string, any>;
}

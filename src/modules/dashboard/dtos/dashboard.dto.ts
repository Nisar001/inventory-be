import { IsString, IsOptional, IsNumber } from "class-validator";

export class DashboardMetricsDto {
  @IsOptional()
  startDate?: string;

  @IsOptional()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  days?: number; // Last N days
}

export class WidgetConfigDto {
  @IsString()
  widgetId: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  type?: "chart" | "metric" | "table" | "gauge";

  @IsOptional()
  position?: { row: number; col: number };

  @IsOptional()
  size?: { width: number; height: number };

  @IsOptional()
  config?: Record<string, any>;
}

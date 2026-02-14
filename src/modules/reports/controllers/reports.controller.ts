import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { ReportsService } from "../services/reports.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";
import { GenerateReportDto } from "../dtos/generate-report.dto";

@ApiTags("Reports")
@Controller("reports")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Post("generate")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Generate custom report" })
  @ApiResponse({ status: 200, description: "Report generated" })
  async generateReport(@Body() generateReportDto: GenerateReportDto) {
    return await this.reportsService.generateReport(generateReportDto);
  }

  @Get("sales")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get sales report" })
  @ApiResponse({ status: 200, description: "Sales report" })
  async getSalesReport(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("groupBy") groupBy?: string,
  ) {
    return await this.reportsService.generateSalesReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
      groupBy,
    );
  }

  @Get("purchases")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get purchases report" })
  @ApiResponse({ status: 200, description: "Purchases report" })
  async getPurchasesReport(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.reportsService.generatePurchasesReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("inventory")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get inventory report" })
  @ApiResponse({ status: 200, description: "Inventory report" })
  async getInventoryReport(@Query("warehouseId") warehouseId?: string) {
    return await this.reportsService.generateInventoryReport(warehouseId);
  }

  @Get("revenue")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get revenue report" })
  @ApiResponse({ status: 200, description: "Revenue report" })
  async getRevenueReport(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("groupBy") groupBy?: string,
  ) {
    return await this.reportsService.generateRevenueReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
      groupBy,
    );
  }

  @Get("profit-loss")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get profit/loss report" })
  @ApiResponse({ status: 200, description: "P&L report" })
  async getProfitLossReport(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.reportsService.generateProfitLossReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("expenses")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get expenses report" })
  @ApiResponse({ status: 200, description: "Expenses report" })
  async getExpensesReport(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.reportsService.generateExpensesReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("product-performance")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get product performance report" })
  @ApiResponse({ status: 200, description: "Product performance report" })
  async getProductPerformanceReport(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.reportsService.generateProductPerformanceReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("customer-analysis")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get customer analysis report" })
  @ApiResponse({ status: 200, description: "Customer analysis report" })
  async getCustomerAnalysisReport(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.reportsService.generateCustomerAnalysisReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("tax-summary")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get tax summary report" })
  @ApiResponse({ status: 200, description: "Tax report" })
  async getTaxReport(@Query("startDate") startDate?: string, @Query("endDate") endDate?: string) {
    return await this.reportsService.generateTaxReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Post("export")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Export report in format" })
  @ApiResponse({ status: 200, description: "Export info" })
  async exportReport(@Body() body: { reportData: any; format: "json" | "pdf" | "excel" | "csv" }) {
    return await this.reportsService.exportReport(body.reportData, body.format);
  }
}

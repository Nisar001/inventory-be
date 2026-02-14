import { Controller, Get, Query, UseGuards, HttpCode, HttpStatus } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { DashboardService } from "../services/dashboard.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Dashboard")
@Controller("dashboard")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get()
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get comprehensive dashboard" })
  @ApiResponse({ status: 200, description: "Complete dashboard data" })
  async getDashboard(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("days") days?: number,
  ) {
    return await this.dashboardService.getComprehensiveDashboard({
      startDate,
      endDate,
      days,
    });
  }

  @Get("metrics")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get key metrics" })
  @ApiResponse({ status: 200, description: "Key business metrics" })
  async getKeyMetrics(@Query("days") days: number = 30) {
    return await this.dashboardService.getKeyMetrics({ days });
  }

  @Get("sales")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get sales overview" })
  @ApiResponse({ status: 200, description: "Sales data" })
  async getSalesOverview(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("groupBy") groupBy?: string,
  ) {
    return await this.dashboardService.getSalesOverview(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
      groupBy,
    );
  }

  @Get("inventory")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get inventory overview" })
  @ApiResponse({ status: 200, description: "Inventory status" })
  async getInventoryOverview(@Query("warehouseId") warehouseId?: string) {
    return await this.dashboardService.getInventoryOverview(warehouseId);
  }

  @Get("financial")
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get financial metrics" })
  @ApiResponse({ status: 200, description: "Financial data" })
  async getFinancialMetrics(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.dashboardService.getFinancialMetrics(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("customers")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get customer metrics" })
  @ApiResponse({ status: 200, description: "Customer analytics" })
  async getCustomerMetrics(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.dashboardService.getCustomerMetrics(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("products")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get product metrics" })
  @ApiResponse({ status: 200, description: "Product performance" })
  async getProductMetrics(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.dashboardService.getProductMetrics(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("operations")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get operational metrics" })
  @ApiResponse({ status: 200, description: "Operational data" })
  async getOperationalMetrics() {
    return await this.dashboardService.getOperationalMetrics();
  }

  @Get("alerts")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get dashboard alerts" })
  @ApiResponse({ status: 200, description: "Current alerts" })
  async getAlerts() {
    return await this.dashboardService.getAlerts();
  }

  @Get("quick-stats")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get quick statistics" })
  @ApiResponse({ status: 200, description: "Quick stats for today/week/month" })
  async getQuickStats() {
    return await this.dashboardService.getQuickStats();
  }
}

import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { AuditLogsService } from "../services/audit-logs.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Audit Logs")
@Controller("audit-logs")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AuditLogsController {
  constructor(private auditLogsService: AuditLogsService) {}

  @Get()
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get all audit logs" })
  @ApiResponse({ status: 200, description: "List of audit logs" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("action") action?: string,
    @Query("resourceType") resourceType?: string,
    @Query("userId") userId?: string,
    @Query("resourceId") resourceId?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.auditLogsService.findAll(
      page,
      limit,
      action,
      resourceType,
      userId,
      resourceId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get(":id")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get audit log by ID" })
  @ApiResponse({ status: 200, description: "Audit log details" })
  async findById(@Param("id") id: string) {
    return await this.auditLogsService.findById(id);
  }

  @Get("user/:userId")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get audit logs by user" })
  @ApiResponse({ status: 200, description: "User audit logs" })
  async findByUserId(
    @Param("userId") userId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
  ) {
    return await this.auditLogsService.findByUserId(userId, page, limit);
  }

  @Get("resource/:resourceId/trail")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get audit trail for resource" })
  @ApiResponse({ status: 200, description: "Audit trail" })
  async getAuditTrail(@Param("resourceId") resourceId: string) {
    return await this.auditLogsService.getAuditTrail(resourceId);
  }

  @Get("resource/:resourceId/history")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get change history for resource" })
  @ApiResponse({ status: 200, description: "Change history" })
  async getResourceChangeHistory(@Param("resourceId") resourceId: string) {
    return await this.auditLogsService.getResourceChangeHistory(resourceId);
  }

  @Get("resource/:resourceId")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get audit logs by resource" })
  @ApiResponse({ status: 200, description: "Resource audit logs" })
  async findByResourceId(
    @Param("resourceId") resourceId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
  ) {
    return await this.auditLogsService.findByResourceId(resourceId, page, limit);
  }

  @Get("type/:resourceType")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get audit logs by resource type" })
  @ApiResponse({ status: 200, description: "Resource type audit logs" })
  async findByResourceType(
    @Param("resourceType") resourceType: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
  ) {
    return await this.auditLogsService.findByResourceType(resourceType, page, limit);
  }

  @Get("user/:userId/activity")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get user activity summary" })
  @ApiResponse({ status: 200, description: "User activity" })
  async getUserActivity(@Param("userId") userId: string, @Query("days") days: number = 7) {
    return await this.auditLogsService.getUserActivity(userId, days);
  }
}

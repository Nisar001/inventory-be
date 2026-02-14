import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AuditLog, AuditLogDocument } from "../schemas/audit-log.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";
import { AuditAction, AuditResourceType } from "../dtos/audit-log.dto";

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
    private logger: LoggerService,
  ) {}

  async log(
    userId: string,
    userName: string,
    action: AuditAction,
    resourceType: AuditResourceType,
    resourceId: string,
    changes?: Record<string, any>,
    oldValues?: Record<string, any>,
    newValues?: Record<string, any>,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<any> {
    try {
      const auditLog = await this.auditLogModel.create({
        userId,
        userName,
        action,
        resourceType,
        resourceId,
        changes,
        oldValues,
        newValues,
        metadata,
        ipAddress,
        userAgent,
        timestamp: new Date(),
      });

      this.logger.log(
        `Audit log created: ${action} on ${resourceType} ${resourceId} by ${userName}`,
        "AuditLogsService",
      );
      return auditLog;
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.log");
      throw error;
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 20,
    action?: string,
    resourceType?: string,
    userId?: string,
    resourceId?: string,
    startDate?: Date,
    endDate?: Date,
  ) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = {};

      if (action) query.action = action;
      if (resourceType) query.resourceType = resourceType;
      if (userId) query.userId = userId;
      if (resourceId) query.resourceId = resourceId;

      if (startDate || endDate) {
        query.timestamp = {};
        if (startDate) query.timestamp.$gte = new Date(startDate);
        if (endDate) query.timestamp.$lte = new Date(endDate);
      }

      const total = await this.auditLogModel.countDocuments(query);
      const auditLogs = await this.auditLogModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ timestamp: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(auditLogs, total, page, take);
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const auditLog = await this.auditLogModel.findById(id).exec();

      if (!auditLog) {
        throw new NotFoundException("Audit log not found");
      }

      return auditLog;
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.findById", { id });
      throw error;
    }
  }

  async findByUserId(userId: string, page: number = 1, limit: number = 20): Promise<any> {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const total = await this.auditLogModel.countDocuments({ userId });
      const auditLogs = await this.auditLogModel
        .find({ userId })
        .skip(skip)
        .limit(take)
        .sort({ timestamp: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(auditLogs, total, page, take);
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.findByUserId", { userId });
      throw error;
    }
  }

  async findByResourceId(resourceId: string, page: number = 1, limit: number = 20): Promise<any> {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const total = await this.auditLogModel.countDocuments({ resourceId });
      const auditLogs = await this.auditLogModel
        .find({ resourceId })
        .skip(skip)
        .limit(take)
        .sort({ timestamp: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(auditLogs, total, page, take);
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.findByResourceId", {
        resourceId,
      });
      throw error;
    }
  }

  async findByResourceType(
    resourceType: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<any> {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const total = await this.auditLogModel.countDocuments({ resourceType });
      const auditLogs = await this.auditLogModel
        .find({ resourceType })
        .skip(skip)
        .limit(take)
        .sort({ timestamp: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(auditLogs, total, page, take);
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.findByResourceType", {
        resourceType,
      });
      throw error;
    }
  }

  async getAuditTrail(resourceId: string): Promise<any> {
    try {
      const trail = await this.auditLogModel.find({ resourceId }).sort({ timestamp: 1 }).exec();

      if (trail.length === 0) {
        throw new NotFoundException("No audit trail found for this resource");
      }

      return {
        resourceId,
        actions: trail.length,
        trail,
        createdDate: trail[0].timestamp,
        lastModifiedDate: trail[trail.length - 1].timestamp,
      };
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.getAuditTrail", {
        resourceId,
      });
      throw error;
    }
  }

  async getUserActivity(userId: string, days: number = 7): Promise<any> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const activity = await this.auditLogModel.aggregate([
        {
          $match: {
            userId,
            timestamp: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: "$action",
            count: { $sum: 1 },
          },
        },
      ]);

      const total = activity.reduce((acc, item) => acc + item.count, 0);

      return {
        userId,
        period: `Last ${days} days`,
        totalActions: total,
        actionBreakdown: activity,
      };
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.getUserActivity", {
        userId,
        days,
      });
      throw error;
    }
  }

  async getResourceChangeHistory(resourceId: string): Promise<any> {
    try {
      const logs = await this.auditLogModel
        .find({
          resourceId,
          action: { $in: [AuditAction.UPDATE, AuditAction.CREATE] },
        })
        .sort({ timestamp: 1 })
        .exec();

      return logs.map((log) => ({
        timestamp: log.timestamp,
        action: log.action,
        modifiedBy: log.userName,
        changes: log.changes,
        oldValues: log.oldValues,
        newValues: log.newValues,
      }));
    } catch (error) {
      this.logger.logError(error, "AuditLogsService.getResourceChangeHistory", {
        resourceId,
      });
      throw error;
    }
  }
}

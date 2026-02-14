import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { StockAdjustment, StockAdjustmentDocument } from "../schemas/stock-adjustment.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class StockAdjustmentsService {
  constructor(
    @InjectModel(StockAdjustment.name)
    private stockAdjustmentModel: Model<StockAdjustmentDocument>,
    private logger: LoggerService,
  ) {}

  async create(createStockAdjustmentDto: any): Promise<any> {
    try {
      const adjustment = await this.stockAdjustmentModel.create(createStockAdjustmentDto);
      this.logger.log(
        `Stock adjustment created: ${adjustment.adjustmentNumber}`,
        "StockAdjustmentsService",
      );
      return adjustment;
    } catch (error) {
      this.logger.logError(error, "StockAdjustmentsService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, reason?: string, warehouse?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (reason) {
        query.reason = reason;
      }

      if (warehouse && Types.ObjectId.isValid(warehouse)) {
        query.warehouse = new Types.ObjectId(warehouse);
      }

      const total = await this.stockAdjustmentModel.countDocuments(query);
      const adjustments = await this.stockAdjustmentModel
        .find(query)
        .populate("warehouse items.product")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(adjustments, total, page, take);
    } catch (error) {
      this.logger.logError(error, "StockAdjustmentsService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid stock adjustment ID");
      }

      const adjustment = await this.stockAdjustmentModel
        .findOne({ _id: id, isDeleted: false })
        .populate("warehouse items.product")
        .exec();

      if (!adjustment) {
        throw new NotFoundException("Stock adjustment not found");
      }

      return adjustment;
    } catch (error) {
      this.logger.logError(error, "StockAdjustmentsService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateStockAdjustmentDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid stock adjustment ID");
      }

      const adjustment = await this.stockAdjustmentModel
        .findByIdAndUpdate(id, updateStockAdjustmentDto, { new: true })
        .populate("warehouse items.product");

      if (!adjustment) {
        throw new NotFoundException("Stock adjustment not found");
      }

      this.logger.log(
        `Stock adjustment updated: ${adjustment.adjustmentNumber}`,
        "StockAdjustmentsService",
      );
      return adjustment;
    } catch (error) {
      this.logger.logError(error, "StockAdjustmentsService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid stock adjustment ID");
      }

      const adjustment = await this.stockAdjustmentModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!adjustment) {
        throw new NotFoundException("Stock adjustment not found");
      }

      this.logger.log(
        `Stock adjustment deleted: ${adjustment.adjustmentNumber}`,
        "StockAdjustmentsService",
      );
      return { message: "Stock adjustment deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "StockAdjustmentsService.delete", { id });
      throw error;
    }
  }
}

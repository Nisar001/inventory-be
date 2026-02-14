import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { StockTransfer, StockTransferDocument } from "../schemas/stock-transfer.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class StockTransfersService {
  constructor(
    @InjectModel(StockTransfer.name)
    private stockTransferModel: Model<StockTransferDocument>,
    private logger: LoggerService,
  ) {}

  async create(createStockTransferDto: any): Promise<any> {
    try {
      const transfer = await this.stockTransferModel.create(createStockTransferDto);
      this.logger.log(
        `Stock transfer created: ${transfer.transferNumber}`,
        "StockTransfersService",
      );
      return transfer;
    } catch (error) {
      this.logger.logError(error, "StockTransfersService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, status?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (status) {
        query.status = status;
      }

      const total = await this.stockTransferModel.countDocuments(query);
      const transfers = await this.stockTransferModel
        .find(query)
        .populate("fromWarehouse toWarehouse items.product")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(transfers, total, page, take);
    } catch (error) {
      this.logger.logError(error, "StockTransfersService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid stock transfer ID");
      }

      const transfer = await this.stockTransferModel
        .findOne({ _id: id, isDeleted: false })
        .populate("fromWarehouse toWarehouse items.product")
        .exec();

      if (!transfer) {
        throw new NotFoundException("Stock transfer not found");
      }

      return transfer;
    } catch (error) {
      this.logger.logError(error, "StockTransfersService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateStockTransferDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid stock transfer ID");
      }

      const transfer = await this.stockTransferModel
        .findByIdAndUpdate(id, updateStockTransferDto, { new: true })
        .populate("fromWarehouse toWarehouse items.product");

      if (!transfer) {
        throw new NotFoundException("Stock transfer not found");
      }

      this.logger.log(
        `Stock transfer updated: ${transfer.transferNumber}`,
        "StockTransfersService",
      );
      return transfer;
    } catch (error) {
      this.logger.logError(error, "StockTransfersService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid stock transfer ID");
      }

      const transfer = await this.stockTransferModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!transfer) {
        throw new NotFoundException("Stock transfer not found");
      }

      this.logger.log(
        `Stock transfer deleted: ${transfer.transferNumber}`,
        "StockTransfersService",
      );
      return { message: "Stock transfer deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "StockTransfersService.delete", { id });
      throw error;
    }
  }
}

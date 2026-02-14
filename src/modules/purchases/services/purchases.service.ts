import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { PurchaseOrder, PurchaseOrderDocument } from "../schemas/purchase-order.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class PurchasesService {
  constructor(
    @InjectModel(PurchaseOrder.name)
    private purchaseModel: Model<PurchaseOrderDocument>,
    private logger: LoggerService,
  ) {}

  async create(createPurchaseDto: any): Promise<any> {
    try {
      const purchase = await this.purchaseModel.create(createPurchaseDto);
      this.logger.log(`Purchase order created: ${purchase.orderNumber}`, "PurchasesService");
      return purchase;
    } catch (error) {
      this.logger.logError(error, "PurchasesService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, status?: string, supplier?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (status) {
        query.status = status;
      }

      if (supplier && Types.ObjectId.isValid(supplier)) {
        query.supplier = new Types.ObjectId(supplier);
      }

      const total = await this.purchaseModel.countDocuments(query);
      const purchases = await this.purchaseModel
        .find(query)
        .populate("supplier items.product")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(purchases, total, page, take);
    } catch (error) {
      this.logger.logError(error, "PurchasesService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid purchase order ID");
      }

      const purchase = await this.purchaseModel
        .findOne({ _id: id, isDeleted: false })
        .populate("supplier items.product")
        .exec();

      if (!purchase) {
        throw new NotFoundException("Purchase order not found");
      }

      return purchase;
    } catch (error) {
      this.logger.logError(error, "PurchasesService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updatePurchaseDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid purchase order ID");
      }

      const purchase = await this.purchaseModel
        .findByIdAndUpdate(id, updatePurchaseDto, { new: true })
        .populate("supplier items.product");

      if (!purchase) {
        throw new NotFoundException("Purchase order not found");
      }

      this.logger.log(`Purchase order updated: ${purchase.orderNumber}`, "PurchasesService");
      return purchase;
    } catch (error) {
      this.logger.logError(error, "PurchasesService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid purchase order ID");
      }

      const purchase = await this.purchaseModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!purchase) {
        throw new NotFoundException("Purchase order not found");
      }

      this.logger.log(`Purchase order deleted: ${purchase.orderNumber}`, "PurchasesService");
      return { message: "Purchase order deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "PurchasesService.delete", { id });
      throw error;
    }
  }
}

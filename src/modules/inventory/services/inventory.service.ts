import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Inventory, InventoryDocument } from "../schemas/inventory.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(Inventory.name)
    private inventoryModel: Model<InventoryDocument>,
    private logger: LoggerService,
  ) {}

  async create(createInventoryDto: any): Promise<any> {
    try {
      const inventory = await this.inventoryModel.create(createInventoryDto);
      this.logger.log(`Inventory created for product`, "InventoryService");
      return inventory;
    } catch (error) {
      this.logger.logError(error, "InventoryService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, warehouse?: string, product?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (warehouse && Types.ObjectId.isValid(warehouse)) {
        query.warehouse = new Types.ObjectId(warehouse);
      }

      if (product && Types.ObjectId.isValid(product)) {
        query.product = new Types.ObjectId(product);
      }

      const total = await this.inventoryModel.countDocuments(query);
      const inventories = await this.inventoryModel
        .find(query)
        .populate("product warehouse")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(inventories, total, page, take);
    } catch (error) {
      this.logger.logError(error, "InventoryService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid inventory ID");
      }

      const inventory = await this.inventoryModel
        .findOne({ _id: id, isDeleted: false })
        .populate("product warehouse")
        .exec();

      if (!inventory) {
        throw new NotFoundException("Inventory not found");
      }

      return inventory;
    } catch (error) {
      this.logger.logError(error, "InventoryService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateInventoryDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid inventory ID");
      }

      const inventory = await this.inventoryModel
        .findByIdAndUpdate(id, updateInventoryDto, { new: true })
        .populate("product warehouse");

      if (!inventory) {
        throw new NotFoundException("Inventory not found");
      }

      this.logger.log(`Inventory updated`, "InventoryService");
      return inventory;
    } catch (error) {
      this.logger.logError(error, "InventoryService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid inventory ID");
      }

      const inventory = await this.inventoryModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!inventory) {
        throw new NotFoundException("Inventory not found");
      }

      this.logger.log(`Inventory deleted`, "InventoryService");
      return { message: "Inventory deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "InventoryService.delete", { id });
      throw error;
    }
  }
}

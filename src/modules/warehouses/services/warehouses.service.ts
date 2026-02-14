import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Warehouse, WarehouseDocument } from "../schemas/warehouse.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class WarehousesService {
  constructor(
    @InjectModel(Warehouse.name)
    private warehouseModel: Model<WarehouseDocument>,
    private logger: LoggerService,
  ) {}

  async create(createWarehouseDto: any): Promise<any> {
    try {
      const warehouse = await this.warehouseModel.create(createWarehouseDto);
      this.logger.log(`Warehouse created: ${warehouse.name}`, "WarehousesService");
      return warehouse;
    } catch (error) {
      this.logger.logError(error, "WarehousesService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, search?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: "i" } },
          { code: { $regex: search, $options: "i" } },
          { city: { $regex: search, $options: "i" } },
        ];
      }

      const total = await this.warehouseModel.countDocuments(query);
      const warehouses = await this.warehouseModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(warehouses, total, page, take);
    } catch (error) {
      this.logger.logError(error, "WarehousesService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid warehouse ID");
      }

      const warehouse = await this.warehouseModel.findOne({ _id: id, isDeleted: false }).exec();

      if (!warehouse) {
        throw new NotFoundException("Warehouse not found");
      }

      return warehouse;
    } catch (error) {
      this.logger.logError(error, "WarehousesService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateWarehouseDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid warehouse ID");
      }

      const warehouse = await this.warehouseModel.findByIdAndUpdate(id, updateWarehouseDto, {
        new: true,
      });

      if (!warehouse) {
        throw new NotFoundException("Warehouse not found");
      }

      this.logger.log(`Warehouse updated: ${warehouse.name}`, "WarehousesService");
      return warehouse;
    } catch (error) {
      this.logger.logError(error, "WarehousesService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid warehouse ID");
      }

      const warehouse = await this.warehouseModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!warehouse) {
        throw new NotFoundException("Warehouse not found");
      }

      this.logger.log(`Warehouse deleted: ${warehouse.name}`, "WarehousesService");
      return { message: "Warehouse deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "WarehousesService.delete", { id });
      throw error;
    }
  }
}

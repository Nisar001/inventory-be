import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Supplier, SupplierDocument } from "../schemas/supplier.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class SuppliersService {
  constructor(
    @InjectModel(Supplier.name) private supplierModel: Model<SupplierDocument>,
    private logger: LoggerService,
  ) {}

  async create(createSupplierDto: any): Promise<any> {
    try {
      const supplier = await this.supplierModel.create(createSupplierDto);
      this.logger.log(`Supplier created: ${supplier.name}`, "SuppliersService");
      return supplier;
    } catch (error) {
      this.logger.logError(error, "SuppliersService.create");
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
          { email: { $regex: search, $options: "i" } },
          { city: { $regex: search, $options: "i" } },
        ];
      }

      const total = await this.supplierModel.countDocuments(query);
      const suppliers = await this.supplierModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(suppliers, total, page, take);
    } catch (error) {
      this.logger.logError(error, "SuppliersService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid supplier ID");
      }

      const supplier = await this.supplierModel.findOne({ _id: id, isDeleted: false }).exec();

      if (!supplier) {
        throw new NotFoundException("Supplier not found");
      }

      return supplier;
    } catch (error) {
      this.logger.logError(error, "SuppliersService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateSupplierDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid supplier ID");
      }

      const supplier = await this.supplierModel.findByIdAndUpdate(id, updateSupplierDto, {
        new: true,
      });

      if (!supplier) {
        throw new NotFoundException("Supplier not found");
      }

      this.logger.log(`Supplier updated: ${supplier.name}`, "SuppliersService");
      return supplier;
    } catch (error) {
      this.logger.logError(error, "SuppliersService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid supplier ID");
      }

      const supplier = await this.supplierModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!supplier) {
        throw new NotFoundException("Supplier not found");
      }

      this.logger.log(`Supplier deleted: ${supplier.name}`, "SuppliersService");
      return { message: "Supplier deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "SuppliersService.delete", { id });
      throw error;
    }
  }
}

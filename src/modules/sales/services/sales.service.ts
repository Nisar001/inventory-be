import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { SalesOrder, SalesOrderDocument } from "../schemas/sales-order.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class SalesService {
  constructor(
    @InjectModel(SalesOrder.name) private salesModel: Model<SalesOrderDocument>,
    private logger: LoggerService,
  ) {}

  async create(createSalesDto: any): Promise<any> {
    try {
      const sales = await this.salesModel.create(createSalesDto);
      this.logger.log(`Sales order created: ${sales.orderNumber}`, "SalesService");
      return sales;
    } catch (error) {
      this.logger.logError(error, "SalesService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, status?: string, customer?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (status) {
        query.status = status;
      }

      if (customer && Types.ObjectId.isValid(customer)) {
        query.customer = new Types.ObjectId(customer);
      }

      const total = await this.salesModel.countDocuments(query);
      const sales = await this.salesModel
        .find(query)
        .populate("customer items.product")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(sales, total, page, take);
    } catch (error) {
      this.logger.logError(error, "SalesService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid sales order ID");
      }

      const sales = await this.salesModel
        .findOne({ _id: id, isDeleted: false })
        .populate("customer items.product")
        .exec();

      if (!sales) {
        throw new NotFoundException("Sales order not found");
      }

      return sales;
    } catch (error) {
      this.logger.logError(error, "SalesService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateSalesDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid sales order ID");
      }

      const sales = await this.salesModel
        .findByIdAndUpdate(id, updateSalesDto, { new: true })
        .populate("customer items.product");

      if (!sales) {
        throw new NotFoundException("Sales order not found");
      }

      this.logger.log(`Sales order updated: ${sales.orderNumber}`, "SalesService");
      return sales;
    } catch (error) {
      this.logger.logError(error, "SalesService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid sales order ID");
      }

      const sales = await this.salesModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });

      if (!sales) {
        throw new NotFoundException("Sales order not found");
      }

      this.logger.log(`Sales order deleted: ${sales.orderNumber}`, "SalesService");
      return { message: "Sales order deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "SalesService.delete", { id });
      throw error;
    }
  }
}

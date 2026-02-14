import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Customer, CustomerDocument } from "../schemas/customer.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name) private customerModel: Model<CustomerDocument>,
    private logger: LoggerService,
  ) {}

  async create(createCustomerDto: any): Promise<any> {
    try {
      const customer = await this.customerModel.create(createCustomerDto);
      this.logger.log(`Customer created: ${customer.email}`, "CustomersService");
      return customer;
    } catch (error) {
      this.logger.logError(error, "CustomersService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, search?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (search) {
        query.$or = [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ];
      }

      const total = await this.customerModel.countDocuments(query);
      const customers = await this.customerModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(customers, total, page, take);
    } catch (error) {
      this.logger.logError(error, "CustomersService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid customer ID");
      }

      const customer = await this.customerModel.findOne({ _id: id, isDeleted: false }).exec();

      if (!customer) {
        throw new NotFoundException("Customer not found");
      }

      return customer;
    } catch (error) {
      this.logger.logError(error, "CustomersService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateCustomerDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid customer ID");
      }

      const customer = await this.customerModel.findByIdAndUpdate(id, updateCustomerDto, {
        new: true,
      });

      if (!customer) {
        throw new NotFoundException("Customer not found");
      }

      this.logger.log(`Customer updated: ${customer.email}`, "CustomersService");
      return customer;
    } catch (error) {
      this.logger.logError(error, "CustomersService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid customer ID");
      }

      const customer = await this.customerModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!customer) {
        throw new NotFoundException("Customer not found");
      }

      this.logger.log(`Customer deleted: ${customer.email}`, "CustomersService");
      return { message: "Customer deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "CustomersService.delete", { id });
      throw error;
    }
  }
}

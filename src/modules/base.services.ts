import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Brand, BrandDocument } from "./brands/schemas/brand.schema";
import { Supplier, SupplierDocument } from "./suppliers/schemas/supplier.schema";
import { Customer, CustomerDocument } from "./customers/schemas/customer.schema";
import { Warehouse, WarehouseDocument } from "./warehouses/schemas/warehouse.schema";
import { LoggerService } from "../common/logger/logger.service";
import { PaginationHelper } from "../common/helpers";

//BRANDS SERVICE
@Injectable()
export class BrandsService {
  constructor(
    @InjectModel(Brand.name) private model: Model<BrandDocument>,
    private logger: LoggerService,
  ) {}
  async create(dto: any) {
    const doc = await this.model.create(dto);
    this.logger.log(`Created: ${doc.name}`, "Brands");
    return doc;
  }
  async findAll(page: number = 1, limit: number = 20) {
    const { skip, take } = PaginationHelper.calculatePagination(page, limit);
    const total = await this.model.countDocuments({ isDeleted: false });
    const data = await this.model.find({ isDeleted: false }).skip(skip).limit(take).exec();
    return PaginationHelper.buildPaginationResponse(data, total, page, take);
  }
  async findById(id: string) {
    return await this.model.findById(id).exec();
  }
  async update(id: string, dto: any) {
    return await this.model.findByIdAndUpdate(id, dto, { new: true });
  }
  async delete(id: string) {
    await this.model.findByIdAndUpdate(id, { isDeleted: true });
    return { message: "Deleted" };
  }
}

// SUPPLIERS SERVICE
@Injectable()
export class SuppliersService {
  constructor(
    @InjectModel(Supplier.name) private model: Model<SupplierDocument>,
    private logger: LoggerService,
  ) {}
  async create(dto: any) {
    const doc = await this.model.create(dto);
    this.logger.log(`Created: ${doc.name}`, "Suppliers");
    return doc;
  }
  async findAll(page: number = 1, limit: number = 20) {
    const { skip, take } = PaginationHelper.calculatePagination(page, limit);
    const total = await this.model.countDocuments({ isDeleted: false });
    const data = await this.model.find({ isDeleted: false }).skip(skip).limit(take).exec();
    return PaginationHelper.buildPaginationResponse(data, total, page, take);
  }
  async findById(id: string) {
    return await this.model.findById(id).populate("products").exec();
  }
  async update(id: string, dto: any) {
    return await this.model.findByIdAndUpdate(id, dto, { new: true });
  }
  async delete(id: string) {
    await this.model.findByIdAndUpdate(id, { isDeleted: true });
    return { message: "Deleted" };
  }
}

// CUSTOMERS SERVICE
@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name) private model: Model<CustomerDocument>,
    private logger: LoggerService,
  ) {}
  async create(dto: any) {
    const doc = await this.model.create(dto);
    this.logger.log(`Created: ${doc.email}`, "Customers");
    return doc;
  }
  async findAll(page: number = 1, limit: number = 20) {
    const { skip, take } = PaginationHelper.calculatePagination(page, limit);
    const total = await this.model.countDocuments({ isDeleted: false });
    const data = await this.model.find({ isDeleted: false }).skip(skip).limit(take).exec();
    return PaginationHelper.buildPaginationResponse(data, total, page, take);
  }
  async findById(id: string) {
    return await this.model.findById(id).exec();
  }
  async update(id: string, dto: any) {
    return await this.model.findByIdAndUpdate(id, dto, { new: true });
  }
  async delete(id: string) {
    await this.model.findByIdAndUpdate(id, { isDeleted: true });
    return { message: "Deleted" };
  }
}

// WAREHOUSES SERVICE
@Injectable()
export class WarehousesService {
  constructor(
    @InjectModel(Warehouse.name) private model: Model<WarehouseDocument>,
    private logger: LoggerService,
  ) {}
  async create(dto: any) {
    const doc = await this.model.create(dto);
    this.logger.log(`Created: ${doc.name}`, "Warehouses");
    return doc;
  }
  async findAll(page: number = 1, limit: number = 20) {
    const { skip, take } = PaginationHelper.calculatePagination(page, limit);
    const total = await this.model.countDocuments({ isDeleted: false });
    const data = await this.model.find({ isDeleted: false }).skip(skip).limit(take).exec();
    return PaginationHelper.buildPaginationResponse(data, total, page, take);
  }
  async findById(id: string) {
    return await this.model.findById(id).exec();
  }
  async update(id: string, dto: any) {
    return await this.model.findByIdAndUpdate(id, dto, { new: true });
  }
  async delete(id: string) {
    await this.model.findByIdAndUpdate(id, { isDeleted: true });
    return { message: "Deleted" };
  }
}

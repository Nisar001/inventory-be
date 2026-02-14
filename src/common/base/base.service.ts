import { Model, Types } from "mongoose";
import { LoggerService } from "../logger/logger.service";
import { PaginationHelper } from "../helpers";

export class BaseService<T> {
  constructor(
    protected model: Model<any>,
    protected logger: LoggerService,
    protected modelName: string,
  ) {}

  async create(dto: any): Promise<T> {
    const doc = await this.model.create(dto);
    this.logger.log(`Created ${this.modelName}`, `${this.modelName}Service`);
    return doc as T;
  }

  async findAll(page: number = 1, limit: number = 20, query: any = {}): Promise<any> {
    const { skip, take } = PaginationHelper.calculatePagination(page, limit);
    const finalQuery = { ...query, isDeleted: false };
    const total = await this.model.countDocuments(finalQuery);
    const data = await this.model
      .find(finalQuery)
      .skip(skip)
      .limit(take)
      .sort({ createdAt: -1 })
      .populate({ path: "*", select: "-password" })
      .exec();
    return PaginationHelper.buildPaginationResponse(data, total, page, take);
  }

  async findById(id: string): Promise<T> {
    if (!Types.ObjectId.isValid(id)) throw new Error("Invalid ID format");
    const doc = await this.model
      .findOne({ _id: id, isDeleted: false })
      .populate({ path: "*", select: "-password" })
      .exec();
    if (!doc) throw new Error(`${this.modelName} not found`);
    return doc as T;
  }

  async update(id: string, dto: any): Promise<T> {
    const doc = await this.model.findByIdAndUpdate(id, dto, {
      new: true,
      runValidators: true,
    });
    if (!doc) throw new Error(`${this.modelName} not found`);
    this.logger.log(`Updated ${this.modelName}`, `${this.modelName}Service`);
    return doc as T;
  }

  async delete(id: string): Promise<any> {
    const doc = await this.model.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
    if (!doc) throw new Error(`${this.modelName} not found`);
    this.logger.log(`Deleted ${this.modelName}`, `${this.modelName}Service`);
    return { message: `${this.modelName} deleted successfully` };
  }
}

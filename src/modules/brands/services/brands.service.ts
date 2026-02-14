import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Brand, BrandDocument } from "../schemas/brand.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class BrandsService {
  constructor(
    @InjectModel(Brand.name) private model: Model<BrandDocument>,
    private logger: LoggerService,
  ) {}

  async create(dto: any): Promise<any> {
    const doc = await this.model.create(dto);
    this.logger.log(`Brand created: ${doc.name}`, "BrandsService");
    return doc;
  }

  async findAll(page: number = 1, limit: number = 20) {
    const { skip, take } = PaginationHelper.calculatePagination(page, limit);
    const total = await this.model.countDocuments({ isDeleted: false });
    const data = await this.model
      .find({ isDeleted: false })
      .skip(skip)
      .limit(take)
      .sort({ createdAt: -1 })
      .exec();
    return PaginationHelper.buildPaginationResponse(data, total, page, take);
  }

  async findById(id: string): Promise<any> {
    return await this.model.findOne({ _id: id, isDeleted: false }).exec();
  }

  async update(id: string, dto: any): Promise<any> {
    const doc = await this.model.findByIdAndUpdate(id, dto, { new: true });
    this.logger.log(`Brand updated: ${doc.name}`, "BrandsService");
    return doc;
  }

  async delete(id: string): Promise<any> {
    await this.model.findByIdAndUpdate(id, { isDeleted: true });
    return { message: "Brand deleted successfully" };
  }
}

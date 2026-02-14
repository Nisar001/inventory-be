import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Category, CategoryDocument } from "../schemas/category.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    private logger: LoggerService,
  ) {}

  async create(createDto: any): Promise<any> {
    const category = await this.categoryModel.create(createDto);
    this.logger.log(`Category created: ${category.name}`, "CategoriesService");
    return category;
  }

  async findAll(page: number = 1, limit: number = 20) {
    const { skip, take } = PaginationHelper.calculatePagination(page, limit);
    const total = await this.categoryModel.countDocuments({ isDeleted: false });
    const categories = await this.categoryModel
      .find({ isDeleted: false })
      .skip(skip)
      .limit(take)
      .sort({ displayOrder: 1 })
      .exec();

    return PaginationHelper.buildPaginationResponse(categories, total, page, take);
  }

  async findById(id: string): Promise<any> {
    return await this.categoryModel.findOne({ _id: id, isDeleted: false }).exec();
  }

  async update(id: string, updateDto: any): Promise<any> {
    const category = await this.categoryModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    });
    this.logger.log(`Category updated: ${category.name}`, "CategoriesService");
    return category;
  }

  async delete(id: string): Promise<any> {
    await this.categoryModel.findByIdAndUpdate(id, { isDeleted: true });
    return { message: "Category deleted successfully" };
  }
}

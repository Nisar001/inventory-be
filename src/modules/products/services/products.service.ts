import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Product, ProductDocument } from "../schemas/product.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private logger: LoggerService,
  ) {}

  async create(createProductDto: any): Promise<any> {
    try {
      const product = await this.productModel.create(createProductDto);
      this.logger.log(`Product created: ${product.sku}`, "ProductsService");
      return product;
    } catch (error) {
      this.logger.logError(error, "ProductsService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, search?: string, category?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isActive: true, isDeleted: false };

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: "i" } },
          { sku: { $regex: search, $options: "i" } },
          { barcode: { $regex: search, $options: "i" } },
        ];
      }

      if (category) {
        query.category = new Types.ObjectId(category);
      }

      const total = await this.productModel.countDocuments(query);
      const products = await this.productModel
        .find(query)
        .populate("category brand")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(products, total, page, take);
    } catch (error) {
      this.logger.logError(error, "ProductsService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const product = await this.productModel
        .findOne({ _id: id, isDeleted: false })
        .populate("category brand")
        .exec();

      if (!product) {
        throw new Error("Product not found");
      }

      return product;
    } catch (error) {
      this.logger.logError(error, "ProductsService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateProductDto: any): Promise<any> {
    try {
      const product = await this.productModel.findByIdAndUpdate(id, updateProductDto, {
        new: true,
        runValidators: true,
      });

      if (!product) {
        throw new Error("Product not found");
      }

      this.logger.log(`Product updated: ${product.sku}`, "ProductsService");
      return product;
    } catch (error) {
      this.logger.logError(error, "ProductsService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      const product = await this.productModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!product) {
        throw new Error("Product not found");
      }

      this.logger.log(`Product deleted: ${product.sku}`, "ProductsService");
      return { message: "Product deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "ProductsService.delete", { id });
      throw error;
    }
  }
}

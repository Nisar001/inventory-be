import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Return, ReturnDocument } from "../schemas/return.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class ReturnsService {
  constructor(
    @InjectModel(Return.name) private returnModel: Model<ReturnDocument>,
    private logger: LoggerService,
  ) {}

  async create(createReturnDto: any): Promise<any> {
    try {
      const ret = await this.returnModel.create(createReturnDto);
      this.logger.log(`Return created: ${ret.returnNumber}`, "ReturnsService");
      return ret;
    } catch (error) {
      this.logger.logError(error, "ReturnsService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, returnType?: string, status?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (returnType) {
        query.returnType = returnType;
      }

      if (status) {
        query.status = status;
      }

      const total = await this.returnModel.countDocuments(query);
      const returns = await this.returnModel
        .find(query)
        .populate("customer supplier items.product")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(returns, total, page, take);
    } catch (error) {
      this.logger.logError(error, "ReturnsService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid return ID");
      }

      const ret = await this.returnModel
        .findOne({ _id: id, isDeleted: false })
        .populate("customer supplier items.product")
        .exec();

      if (!ret) {
        throw new NotFoundException("Return not found");
      }

      return ret;
    } catch (error) {
      this.logger.logError(error, "ReturnsService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateReturnDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid return ID");
      }

      const ret = await this.returnModel
        .findByIdAndUpdate(id, updateReturnDto, { new: true })
        .populate("customer supplier items.product");

      if (!ret) {
        throw new NotFoundException("Return not found");
      }

      this.logger.log(`Return updated: ${ret.returnNumber}`, "ReturnsService");
      return ret;
    } catch (error) {
      this.logger.logError(error, "ReturnsService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid return ID");
      }

      const ret = await this.returnModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });

      if (!ret) {
        throw new NotFoundException("Return not found");
      }

      this.logger.log(`Return deleted: ${ret.returnNumber}`, "ReturnsService");
      return { message: "Return deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "ReturnsService.delete", { id });
      throw error;
    }
  }
}

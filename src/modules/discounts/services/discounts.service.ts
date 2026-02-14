import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Discount, DiscountDocument } from "../schemas/discount.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";
import { CreateDiscountDto, DiscountType } from "../dtos/create-discount.dto";
import { UpdateDiscountDto } from "../dtos/update-discount.dto";

@Injectable()
export class DiscountsService {
  constructor(
    @InjectModel(Discount.name) private discountModel: Model<DiscountDocument>,
    private logger: LoggerService,
  ) {}

  async create(createDiscountDto: CreateDiscountDto): Promise<any> {
    try {
      const existing = await this.discountModel.findOne({
        code: createDiscountDto.code,
      });
      if (existing) {
        throw new BadRequestException("Discount code already exists");
      }

      const discount = await this.discountModel.create(createDiscountDto);
      this.logger.log(`Discount created: ${discount.code}`, "DiscountsService");
      return discount;
    } catch (error) {
      this.logger.logError(error, "DiscountsService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, isActive?: boolean, search?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = {};

      if (isActive !== undefined) {
        query.isActive = isActive;
      }

      if (search) {
        query.$or = [
          { code: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }

      const total = await this.discountModel.countDocuments(query);
      const discounts = await this.discountModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(discounts, total, page, take);
    } catch (error) {
      this.logger.logError(error, "DiscountsService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const discount = await this.discountModel.findById(id).exec();

      if (!discount) {
        throw new NotFoundException("Discount not found");
      }

      return discount;
    } catch (error) {
      this.logger.logError(error, "DiscountsService.findById", { id });
      throw error;
    }
  }

  async findByCode(code: string): Promise<any> {
    try {
      const discount = await this.discountModel.findOne({ code, isActive: true }).exec();

      if (!discount) {
        throw new NotFoundException("Valid discount code not found");
      }

      if (discount.validUntil && new Date() > discount.validUntil) {
        throw new BadRequestException("Discount code has expired");
      }

      return discount;
    } catch (error) {
      this.logger.logError(error, "DiscountsService.findByCode", { code });
      throw error;
    }
  }

  async update(id: string, updateDiscountDto: UpdateDiscountDto): Promise<any> {
    try {
      const discount = await this.discountModel.findByIdAndUpdate(id, updateDiscountDto, {
        new: true,
      });

      if (!discount) {
        throw new NotFoundException("Discount not found");
      }

      this.logger.log(`Discount updated: ${discount.code}`, "DiscountsService");
      return discount;
    } catch (error) {
      this.logger.logError(error, "DiscountsService.update", { id });
      throw error;
    }
  }

  async calculateDiscount(discountCode: string, originalAmount: number): Promise<any> {
    try {
      const discount = await this.findByCode(discountCode);

      let discountedAmount = 0;
      let discountPercentage = 0;

      if (discount.discountType === DiscountType.PERCENTAGE) {
        discountedAmount = (originalAmount * discount.value) / 100;
        discountPercentage = discount.value;
      } else if (discount.discountType === DiscountType.FIXED_AMOUNT) {
        discountedAmount = discount.value;
        discountPercentage = (discountedAmount / originalAmount) * 100;
      }

      // Apply max discount limit if set
      if (discount.maxDiscount && discountedAmount > discount.maxDiscount) {
        discountedAmount = discount.maxDiscount;
      }

      // Check minimum purchase requirement
      if (discount.minPurchase && originalAmount < discount.minPurchase) {
        throw new BadRequestException(
          `Minimum purchase of ${discount.minPurchase} required for this discount`,
        );
      }

      const finalAmount = originalAmount - discountedAmount;

      return {
        originalAmount,
        discountedAmount,
        discountPercentage: discountPercentage.toFixed(2),
        finalAmount: finalAmount.toFixed(2),
        discountCode,
      };
    } catch (error) {
      this.logger.logError(error, "DiscountsService.calculateDiscount");
      throw error;
    }
  }

  async bulkApplyDiscount(discountCode: string, amounts: number[]): Promise<any[]> {
    try {
      const discount = await this.findByCode(discountCode);

      return amounts.map((amount) => {
        let discountedAmount = 0;

        if (discount.discountType === DiscountType.PERCENTAGE) {
          discountedAmount = (amount * discount.value) / 100;
        } else if (discount.discountType === DiscountType.FIXED_AMOUNT) {
          discountedAmount = discount.value;
        }

        if (discount.maxDiscount && discountedAmount > discount.maxDiscount) {
          discountedAmount = discount.maxDiscount;
        }

        return {
          originalAmount: amount,
          discountedAmount,
          finalAmount: amount - discountedAmount,
          discountCode,
        };
      });
    } catch (error) {
      this.logger.logError(error, "DiscountsService.bulkApplyDiscount");
      throw error;
    }
  }

  async toggleActive(id: string): Promise<any> {
    try {
      const discount = await this.discountModel.findById(id);

      if (!discount) {
        throw new NotFoundException("Discount not found");
      }

      discount.isActive = !discount.isActive;
      await discount.save();

      this.logger.log(`Discount toggled: ${discount.code}`, "DiscountsService");
      return discount;
    } catch (error) {
      this.logger.logError(error, "DiscountsService.toggleActive", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const result = await this.discountModel.findByIdAndDelete(id);

      if (!result) {
        throw new NotFoundException("Discount not found");
      }

      this.logger.log(`Discount deleted: ${result.code}`, "DiscountsService");
    } catch (error) {
      this.logger.logError(error, "DiscountsService.delete", { id });
      throw error;
    }
  }
}

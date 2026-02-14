import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Pricing, PricingDocument } from "../schemas/pricing.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";
import {
  CreatePricingDto,
  UpdatePricingDto,
  PricingType,
  BulkPricingUpdateDto,
} from "../dtos/create-pricing.dto";

@Injectable()
export class PricingService {
  constructor(
    @InjectModel(Pricing.name) private pricingModel: Model<PricingDocument>,
    private logger: LoggerService,
  ) {}

  async create(createPricingDto: CreatePricingDto): Promise<any> {
    try {
      const existing = await this.pricingModel.findOne({
        product: createPricingDto.productId,
      });
      if (existing) {
        throw new BadRequestException("Pricing already exists for this product");
      }

      const { productId, ...rest } = createPricingDto as any;
      const pricing = await this.pricingModel.create({
        ...rest,
        product: productId,
      });
      this.logger.log(
        `Pricing created for product: ${createPricingDto.productId}`,
        "PricingService",
      );
      return pricing;
    } catch (error) {
      this.logger.logError(error, "PricingService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, isActive?: boolean) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = {};

      if (isActive !== undefined) {
        query.isActive = isActive;
      }

      const total = await this.pricingModel.countDocuments(query);
      const pricings = await this.pricingModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(pricings, total, page, take);
    } catch (error) {
      this.logger.logError(error, "PricingService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const pricing = await this.pricingModel.findById(id).exec();

      if (!pricing) {
        throw new NotFoundException("Pricing not found");
      }

      return pricing;
    } catch (error) {
      this.logger.logError(error, "PricingService.findById", { id });
      throw error;
    }
  }

  async findByProductId(productId: string): Promise<any> {
    try {
      const pricing = await this.pricingModel.findOne({ product: productId }).exec();

      if (!pricing) {
        throw new NotFoundException("Pricing not found for this product");
      }

      return pricing;
    } catch (error) {
      this.logger.logError(error, "PricingService.findByProductId", {
        productId,
      });
      throw error;
    }
  }

  async update(id: string, updatePricingDto: UpdatePricingDto): Promise<any> {
    try {
      this.validatePricing(updatePricingDto);

      const pricing = await this.pricingModel.findByIdAndUpdate(id, updatePricingDto, {
        new: true,
      });

      if (!pricing) {
        throw new NotFoundException("Pricing not found");
      }

      this.logger.log(`Pricing updated for product: ${pricing.product}`, "PricingService");
      return pricing;
    } catch (error) {
      this.logger.logError(error, "PricingService.update", { id });
      throw error;
    }
  }

  async getPrice(productId: string, quantity: number = 1): Promise<any> {
    try {
      const pricing = await this.findByProductId(productId);

      if (!pricing.isActive) {
        throw new BadRequestException("Product pricing is not active");
      }

      let price = pricing.basePrice ?? pricing.sellingPrice;

      // Calculate tiered pricing
      if (pricing.pricingType === PricingType.TIERED && pricing.tieredPricing) {
        const tier = pricing.tieredPricing.find((t) => quantity >= t.quantity);
        if (tier) {
          price = tier.price;
        }
      }

      // Validate price bounds
      if (pricing.maxPrice && price > pricing.maxPrice) {
        price = pricing.maxPrice;
      }
      if (pricing.minPrice && price < pricing.minPrice) {
        price = pricing.minPrice;
      }

      return {
        productId,
        quantity,
        unitPrice: price,
        totalPrice: price * quantity,
        margin: pricing.costPrice ? ((price - pricing.costPrice) / price) * 100 : null,
      };
    } catch (error) {
      this.logger.logError(error, "PricingService.getPrice");
      throw error;
    }
  }

  async getPrices(productIds: string[], quantity: number = 1): Promise<any[]> {
    try {
      const pricings = await this.pricingModel.find({ product: { $in: productIds } }).exec();

      return pricings.map((pricing) => {
        let price = pricing.basePrice ?? pricing.sellingPrice;

        if (pricing.pricingType === PricingType.TIERED && pricing.tieredPricing) {
          const tier = pricing.tieredPricing.find((t) => quantity >= t.quantity);
          if (tier) {
            price = tier.price;
          }
        }

        if (pricing.maxPrice && price > pricing.maxPrice) {
          price = pricing.maxPrice;
        }
        if (pricing.minPrice && price < pricing.minPrice) {
          price = pricing.minPrice;
        }

        return {
          productId: pricing.product?.toString?.() ?? pricing.product,
          quantity,
          unitPrice: price,
          totalPrice: price * quantity,
        };
      });
    } catch (error) {
      this.logger.logError(error, "PricingService.getPrices");
      throw error;
    }
  }

  async calculateMargin(id: string): Promise<any> {
    try {
      const pricing = await this.findById(id);

      if (!pricing.costPrice) {
        throw new BadRequestException("Cost price not set for margin calculation");
      }

      const margin = ((pricing.basePrice - pricing.costPrice) / pricing.basePrice) * 100;

      return {
        productId: pricing.productId,
        basePrice: pricing.basePrice,
        costPrice: pricing.costPrice,
        marginAmount: pricing.basePrice - pricing.costPrice,
        marginPercentage: parseFloat(margin.toFixed(2)),
      };
    } catch (error) {
      this.logger.logError(error, "PricingService.calculateMargin");
      throw error;
    }
  }

  async bulkUpdate(bulkUpdateDto: BulkPricingUpdateDto): Promise<any> {
    try {
      const query: any = {};

      if (bulkUpdateDto.categoryId) {
        query.category = bulkUpdateDto.categoryId;
      }
      if (bulkUpdateDto.supplierId) {
        query.supplier = bulkUpdateDto.supplierId;
      }

      const updateData: any = {};

      if (bulkUpdateDto.newBasePrice) {
        updateData.basePrice = bulkUpdateDto.newBasePrice;
      } else if (bulkUpdateDto.adjustmentPercentage) {
        // Use MongoDB aggregation for percentage adjustment
        return await this.bulkUpdateWithPercentage(query, bulkUpdateDto.adjustmentPercentage);
      }

      const result = await this.pricingModel.updateMany(query, updateData);

      this.logger.log(
        `Bulk pricing update: ${result.modifiedCount} documents updated`,
        "PricingService",
      );

      return {
        modifiedCount: result.modifiedCount,
        message: "Bulk pricing update completed",
      };
    } catch (error) {
      this.logger.logError(error, "PricingService.bulkUpdate");
      throw error;
    }
  }

  private async bulkUpdateWithPercentage(query: any, percentage: number): Promise<any> {
    try {
      const pricings = await this.pricingModel.find(query).exec();
      let updateCount = 0;

      for (const pricing of pricings) {
        const base = pricing.basePrice ?? pricing.sellingPrice;
        const newPrice = base * (1 + percentage / 100);
        (pricing as any).basePrice = newPrice;
        (pricing as any).sellingPrice = newPrice;
        await pricing.save();
        updateCount++;
      }

      return {
        modifiedCount: updateCount,
        percentage,
        message: `Applied ${percentage}% adjustment to ${updateCount} products`,
      };
    } catch (error) {
      this.logger.logError(error, "PricingService.bulkUpdateWithPercentage");
      throw error;
    }
  }

  async toggleActive(id: string): Promise<any> {
    try {
      const pricing = await this.pricingModel.findById(id);

      if (!pricing) {
        throw new NotFoundException("Pricing not found");
      }

      pricing.isActive = !pricing.isActive;
      await pricing.save();

      this.logger.log(`Pricing toggled: ${pricing.product}`, "PricingService");
      return pricing;
    } catch (error) {
      this.logger.logError(error, "PricingService.toggleActive", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const result = await this.pricingModel.findByIdAndDelete(id);

      if (!result) {
        throw new NotFoundException("Pricing not found");
      }

      this.logger.log(`Pricing deleted for product: ${result.product}`, "PricingService");
    } catch (error) {
      this.logger.logError(error, "PricingService.delete", { id });
      throw error;
    }
  }

  private validatePricing(pricingDto: CreatePricingDto | UpdatePricingDto): void {
    if (
      pricingDto.basePrice &&
      pricingDto.costPrice &&
      pricingDto.basePrice < pricingDto.costPrice
    ) {
      throw new BadRequestException("Base price cannot be less than cost price");
    }

    if (pricingDto.minPrice && pricingDto.maxPrice && pricingDto.minPrice > pricingDto.maxPrice) {
      throw new BadRequestException("Minimum price cannot be greater than maximum price");
    }

    if (pricingDto.minMargin && pricingDto.costPrice && pricingDto.basePrice) {
      const margin = ((pricingDto.basePrice - pricingDto.costPrice) / pricingDto.basePrice) * 100;
      if (margin < pricingDto.minMargin) {
        throw new BadRequestException(`Margin must be at least ${pricingDto.minMargin}%`);
      }
    }
  }
}

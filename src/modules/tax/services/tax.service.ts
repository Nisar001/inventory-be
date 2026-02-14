import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Tax, TaxDocument } from "../schemas/tax.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";
import { CreateTaxDto, UpdateTaxDto, CalculateTaxDto } from "../dtos/create-tax.dto";

@Injectable()
export class TaxService {
  constructor(
    @InjectModel(Tax.name) private taxModel: Model<TaxDocument>,
    private logger: LoggerService,
  ) {}

  async create(createTaxDto: CreateTaxDto): Promise<any> {
    try {
      const existing = await this.taxModel.findOne({ name: createTaxDto.name });
      if (existing) {
        throw new BadRequestException("Tax configuration already exists");
      }

      const tax = await this.taxModel.create({
        ...createTaxDto,
        code: this.generateTaxCode(createTaxDto.name),
      });

      this.logger.log(`Tax created: ${tax.name}`, "TaxService");
      return tax;
    } catch (error) {
      this.logger.logError(error, "TaxService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, isActive?: boolean) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (isActive !== undefined) {
        query.isActive = isActive;
      }

      const total = await this.taxModel.countDocuments(query);
      const taxes = await this.taxModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(taxes, total, page, take);
    } catch (error) {
      this.logger.logError(error, "TaxService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const tax = await this.taxModel.findOne({ _id: id, isDeleted: false }).exec();

      if (!tax) {
        throw new NotFoundException("Tax configuration not found");
      }

      return tax;
    } catch (error) {
      this.logger.logError(error, "TaxService.findById", { id });
      throw error;
    }
  }

  async findByName(name: string): Promise<any> {
    try {
      const tax = await this.taxModel.findOne({ name, isDeleted: false, isActive: true }).exec();

      if (!tax) {
        throw new NotFoundException("Tax configuration not found");
      }

      return tax;
    } catch (error) {
      this.logger.logError(error, "TaxService.findByName", { name });
      throw error;
    }
  }

  async findByCode(code: string): Promise<any> {
    try {
      const tax = await this.taxModel.findOne({ code, isDeleted: false, isActive: true }).exec();

      if (!tax) {
        throw new NotFoundException("Tax code not found");
      }

      return tax;
    } catch (error) {
      this.logger.logError(error, "TaxService.findByCode", { code });
      throw error;
    }
  }

  async update(id: string, updateTaxDto: UpdateTaxDto): Promise<any> {
    try {
      const tax = await this.taxModel.findByIdAndUpdate(id, updateTaxDto, {
        new: true,
      });

      if (!tax) {
        throw new NotFoundException("Tax configuration not found");
      }

      this.logger.log(`Tax updated: ${tax.name}`, "TaxService");
      return tax;
    } catch (error) {
      this.logger.logError(error, "TaxService.update", { id });
      throw error;
    }
  }

  async calculateTax(calculateTaxDto: CalculateTaxDto): Promise<any> {
    try {
      let tax: any;

      if (calculateTaxDto.taxId) {
        tax = await this.findById(calculateTaxDto.taxId);
      } else if (calculateTaxDto.taxName) {
        tax = await this.findByName(calculateTaxDto.taxName);
      } else {
        throw new BadRequestException("Tax ID or name must be provided");
      }

      const taxAmount = (calculateTaxDto.amount * tax.rate) / 100;
      const finalAmount = calculateTaxDto.amount + taxAmount;

      return {
        baseAmount: calculateTaxDto.amount,
        taxRate: tax.rate,
        taxAmount: parseFloat(taxAmount.toFixed(2)),
        finalAmount: parseFloat(finalAmount.toFixed(2)),
        taxName: tax.name,
        taxCode: tax.code,
      };
    } catch (error) {
      this.logger.logError(error, "TaxService.calculateTax");
      throw error;
    }
  }

  async calculateMultipleTaxes(amount: number, taxIds: string[]): Promise<any> {
    try {
      const taxes = await this.taxModel.find({ _id: { $in: taxIds }, isDeleted: false }).exec();

      if (taxes.length === 0) {
        throw new NotFoundException("No taxes found");
      }

      let totalTaxAmount = 0;
      const taxBreakdown: any[] = [];

      for (const tax of taxes) {
        const taxAmount = (amount * tax.rate) / 100;
        totalTaxAmount += taxAmount;
        taxBreakdown.push({
          taxName: tax.name,
          taxCode: tax.code,
          rate: tax.rate,
          amount: parseFloat(taxAmount.toFixed(2)),
        });
      }

      const finalAmount = amount + totalTaxAmount;

      return {
        baseAmount: amount,
        totalTaxAmount: parseFloat(totalTaxAmount.toFixed(2)),
        taxBreakdown,
        finalAmount: parseFloat(finalAmount.toFixed(2)),
      };
    } catch (error) {
      this.logger.logError(error, "TaxService.calculateMultipleTaxes");
      throw error;
    }
  }

  async calculateInclusiveTax(totalAmount: number, taxId: string): Promise<any> {
    try {
      const tax = await this.findById(taxId);

      // For inclusive tax: totalAmount = baseAmount + (baseAmount * rate/100)
      // Therefore: baseAmount = totalAmount / (1 + rate/100)
      const baseAmount = totalAmount / (1 + tax.rate / 100);
      const taxAmount = totalAmount - baseAmount;

      return {
        totalAmount,
        baseAmount: parseFloat(baseAmount.toFixed(2)),
        taxRate: tax.rate,
        taxAmount: parseFloat(taxAmount.toFixed(2)),
        taxName: tax.name,
        taxCode: tax.code,
      };
    } catch (error) {
      this.logger.logError(error, "TaxService.calculateInclusiveTax");
      throw error;
    }
  }

  async getAllActiveTaxes(): Promise<any[]> {
    try {
      return await this.taxModel.find({ isActive: true, isDeleted: false }).exec();
    } catch (error) {
      this.logger.logError(error, "TaxService.getAllActiveTaxes");
      throw error;
    }
  }

  async toggleActive(id: string): Promise<any> {
    try {
      const tax = await this.taxModel.findById(id);

      if (!tax) {
        throw new NotFoundException("Tax configuration not found");
      }

      tax.isActive = !tax.isActive;
      await tax.save();

      this.logger.log(`Tax toggled: ${tax.name}`, "TaxService");
      return tax;
    } catch (error) {
      this.logger.logError(error, "TaxService.toggleActive", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const tax = await this.taxModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });

      if (!tax) {
        throw new NotFoundException("Tax configuration not found");
      }

      this.logger.log(`Tax deleted: ${tax.name}`, "TaxService");
    } catch (error) {
      this.logger.logError(error, "TaxService.delete", { id });
      throw error;
    }
  }

  private generateTaxCode(name: string): string {
    return `TAX_${name.replace(/\s+/g, "_").toUpperCase()}_${Date.now()}`.substring(0, 50);
  }
}

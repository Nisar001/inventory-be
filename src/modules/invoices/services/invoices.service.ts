import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Invoice, InvoiceDocument } from "../schemas/invoice.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class InvoicesService {
  constructor(
    @InjectModel(Invoice.name) private invoiceModel: Model<InvoiceDocument>,
    private logger: LoggerService,
  ) {}

  async create(createInvoiceDto: any): Promise<any> {
    try {
      const invoice = await this.invoiceModel.create(createInvoiceDto);
      this.logger.log(`Invoice created: ${invoice.invoiceNumber}`, "InvoicesService");
      return invoice;
    } catch (error) {
      this.logger.logError(error, "InvoicesService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, status?: string, customer?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (status) {
        query.status = status;
      }

      if (customer && Types.ObjectId.isValid(customer)) {
        query.customer = new Types.ObjectId(customer);
      }

      const total = await this.invoiceModel.countDocuments(query);
      const invoices = await this.invoiceModel
        .find(query)
        .populate("customer items.product")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(invoices, total, page, take);
    } catch (error) {
      this.logger.logError(error, "InvoicesService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid invoice ID");
      }

      const invoice = await this.invoiceModel
        .findOne({ _id: id, isDeleted: false })
        .populate("customer items.product")
        .exec();

      if (!invoice) {
        throw new NotFoundException("Invoice not found");
      }

      return invoice;
    } catch (error) {
      this.logger.logError(error, "InvoicesService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateInvoiceDto: any): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid invoice ID");
      }

      const invoice = await this.invoiceModel
        .findByIdAndUpdate(id, updateInvoiceDto, { new: true })
        .populate("customer items.product");

      if (!invoice) {
        throw new NotFoundException("Invoice not found");
      }

      this.logger.log(`Invoice updated: ${invoice.invoiceNumber}`, "InvoicesService");
      return invoice;
    } catch (error) {
      this.logger.logError(error, "InvoicesService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException("Invalid invoice ID");
      }

      const invoice = await this.invoiceModel.findByIdAndUpdate(
        id,
        { isDeleted: true },
        { new: true },
      );

      if (!invoice) {
        throw new NotFoundException("Invoice not found");
      }

      this.logger.log(`Invoice deleted: ${invoice.invoiceNumber}`, "InvoicesService");
      return { message: "Invoice deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "InvoicesService.delete", { id });
      throw error;
    }
  }
}

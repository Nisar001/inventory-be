import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Payment, PaymentDocument } from "../schemas/payment.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";
import { CreatePaymentDto, PaymentStatus } from "../dtos/create-payment.dto";
import { UpdatePaymentDto } from "../dtos/update-payment.dto";

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private logger: LoggerService,
  ) {}

  async create(createPaymentDto: CreatePaymentDto): Promise<any> {
    try {
      // Verify transaction ID uniqueness
      const existing = await this.paymentModel.findOne({
        transactionId: createPaymentDto.transactionId,
      });

      if (existing) {
        throw new BadRequestException("Transaction ID already exists");
      }

      const payment = await this.paymentModel.create({
        transactionId: createPaymentDto.transactionId,
        referenceNumber: createPaymentDto.referenceNumber,
        amount: createPaymentDto.amount,
        paymentMethod: createPaymentDto.paymentMethod,
        status: createPaymentDto.status || PaymentStatus.PENDING,
        paidDate: createPaymentDto.paymentDate,
        description: createPaymentDto.description,
        metadata: createPaymentDto.metadata,
      });

      this.logger.log(`Payment created: ${payment.transactionId}`, "PaymentsService");
      return payment;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.create");
      throw error;
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 20,
    status?: string,
    method?: string,
    startDate?: Date,
    endDate?: Date,
  ) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = {};

      if (status) {
        query.status = status;
      }

      if (method) {
        query.paymentMethod = method;
      }

      if (startDate || endDate) {
        query.paidDate = {};
        if (startDate) {
          query.paidDate.$gte = new Date(startDate);
        }
        if (endDate) {
          query.paidDate.$lte = new Date(endDate);
        }
      }

      const total = await this.paymentModel.countDocuments(query);
      const payments = await this.paymentModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ paidDate: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(payments, total, page, take);
    } catch (error) {
      this.logger.logError(error, "PaymentsService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const payment = await this.paymentModel.findById(id).exec();

      if (!payment) {
        throw new NotFoundException("Payment not found");
      }

      return payment;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.findById", { id });
      throw error;
    }
  }

  async findByTransactionId(transactionId: string): Promise<any> {
    try {
      const payment = await this.paymentModel.findOne({ transactionId }).exec();

      if (!payment) {
        throw new NotFoundException("Payment not found");
      }

      return payment;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.findByTransactionId", {
        transactionId,
      });
      throw error;
    }
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto): Promise<any> {
    try {
      const payment = await this.paymentModel.findByIdAndUpdate(id, updatePaymentDto, {
        new: true,
      });

      if (!payment) {
        throw new NotFoundException("Payment not found");
      }

      this.logger.log(`Payment updated: ${payment.transactionId}`, "PaymentsService");
      return payment;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.update", { id });
      throw error;
    }
  }

  async updateStatus(id: string, status: PaymentStatus): Promise<any> {
    try {
      const payment = await this.paymentModel.findByIdAndUpdate(id, { status }, { new: true });

      if (!payment) {
        throw new NotFoundException("Payment not found");
      }

      this.logger.log(
        `Payment status updated to ${status}: ${payment.transactionId}`,
        "PaymentsService",
      );
      return payment;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.updateStatus", { id });
      throw error;
    }
  }

  async verifyPayment(id: string, verificationData: any): Promise<any> {
    try {
      const payment = await this.paymentModel.findById(id);

      if (!payment) {
        throw new NotFoundException("Payment not found");
      }

      // Verify with external gateway if transactionId matches
      if (payment.transactionId !== verificationData.transactionId) {
        throw new BadRequestException("Transaction ID mismatch");
      }

      payment.status = PaymentStatus.COMPLETED;
      await payment.save();

      this.logger.log(`Payment verified: ${payment.transactionId}`, "PaymentsService");
      return payment;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.verifyPayment", { id });
      throw error;
    }
  }

  async refund(id: string, reason: string): Promise<any> {
    try {
      const payment = await this.paymentModel.findById(id);

      if (!payment) {
        throw new NotFoundException("Payment not found");
      }

      if (payment.status !== PaymentStatus.COMPLETED) {
        throw new BadRequestException("Only completed payments can be refunded");
      }

      payment.status = PaymentStatus.REFUNDED;
      payment.metadata = {
        ...payment.metadata,
        refundReason: reason,
        refundDate: new Date(),
      };

      await payment.save();

      this.logger.log(`Payment refunded: ${payment.transactionId}`, "PaymentsService");
      return payment;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.refund", { id });
      throw error;
    }
  }

  async getTotalByStatus(status: PaymentStatus): Promise<number> {
    try {
      const total = await this.paymentModel.aggregate([
        { $match: { status, isDeleted: false } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);

      return total.length > 0 ? total[0].total : 0;
    } catch (error) {
      this.logger.logError(error, "PaymentsService.getTotalByStatus");
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const result = await this.paymentModel.findByIdAndDelete(id);

      if (!result) {
        throw new NotFoundException("Payment not found");
      }

      this.logger.log(`Payment deleted: ${result.transactionId}`, "PaymentsService");
    } catch (error) {
      this.logger.logError(error, "PaymentsService.delete", { id });
      throw error;
    }
  }
}

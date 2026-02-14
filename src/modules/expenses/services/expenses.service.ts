import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Expense, ExpenseDocument } from "../schemas/expense.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";
import { CreateExpenseDto, ExpenseStatus } from "../dtos/create-expense.dto";

@Injectable()
export class ExpensesService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
    private logger: LoggerService,
  ) {}

  async create(createExpenseDto: CreateExpenseDto): Promise<any> {
    try {
      const expense = await this.expenseModel.create(createExpenseDto);
      this.logger.log(`Expense created: ${expense.description}`, "ExpensesService");
      return expense;
    } catch (error) {
      this.logger.logError(error, "ExpensesService.create");
      throw error;
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 20,
    status?: string,
    category?: string,
    startDate?: Date,
    endDate?: Date,
  ) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const query: any = { isDeleted: false };

      if (status) query.status = status;
      if (category) query.category = category;

      if (startDate || endDate) {
        query.expenseDate = {};
        if (startDate) query.expenseDate.$gte = new Date(startDate);
        if (endDate) query.expenseDate.$lte = new Date(endDate);
      }

      const total = await this.expenseModel.countDocuments(query);
      const expenses = await this.expenseModel
        .find(query)
        .skip(skip)
        .limit(take)
        .sort({ expenseDate: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(expenses, total, page, take);
    } catch (error) {
      this.logger.logError(error, "ExpensesService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const expense = await this.expenseModel.findOne({ _id: id, isDeleted: false }).exec();
      if (!expense) throw new NotFoundException("Expense not found");
      return expense;
    } catch (error) {
      this.logger.logError(error, "ExpensesService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateExpenseDto: Partial<CreateExpenseDto>): Promise<any> {
    try {
      const expense = await this.expenseModel.findByIdAndUpdate(id, updateExpenseDto, {
        new: true,
      });
      if (!expense) throw new NotFoundException("Expense not found");
      this.logger.log(`Expense updated: ${expense.description}`, "ExpensesService");
      return expense;
    } catch (error) {
      this.logger.logError(error, "ExpensesService.update", { id });
      throw error;
    }
  }

  async updateStatus(id: string, status: ExpenseStatus): Promise<any> {
    try {
      const expense = await this.expenseModel.findByIdAndUpdate(id, { status }, { new: true });
      if (!expense) throw new NotFoundException("Expense not found");
      this.logger.log(`Expense status updated: ${status}`, "ExpensesService");
      return expense;
    } catch (error) {
      this.logger.logError(error, "ExpensesService.updateStatus", { id });
      throw error;
    }
  }

  async approveExpense(id: string): Promise<any> {
    return this.updateStatus(id, ExpenseStatus.APPROVED);
  }

  async rejectExpense(id: string): Promise<any> {
    return this.updateStatus(id, ExpenseStatus.REJECTED);
  }

  async markAsPaid(id: string): Promise<any> {
    return this.updateStatus(id, ExpenseStatus.PAID);
  }

  async getTotalByCategory(category?: string, status?: string): Promise<number> {
    try {
      const query: any = { isDeleted: false };
      if (category) query.category = category;
      if (status) query.status = status;

      const total = await this.expenseModel.aggregate([
        { $match: query },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);

      return total.length > 0 ? total[0].total : 0;
    } catch (error) {
      this.logger.logError(error, "ExpensesService.getTotalByCategory");
      throw error;
    }
  }

  async getCategoryBreakdown(startDate?: Date, endDate?: Date): Promise<any> {
    try {
      const query: any = { isDeleted: false, status: ExpenseStatus.APPROVED };

      if (startDate || endDate) {
        query.expenseDate = {};
        if (startDate) query.expenseDate.$gte = new Date(startDate);
        if (endDate) query.expenseDate.$lte = new Date(endDate);
      }

      const breakdown = await this.expenseModel.aggregate([
        { $match: query },
        {
          $group: {
            _id: "$category",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]);

      return breakdown;
    } catch (error) {
      this.logger.logError(error, "ExpensesService.getCategoryBreakdown");
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const result = await this.expenseModel.findByIdAndUpdate(id, {
        isDeleted: true,
      });
      if (!result) throw new NotFoundException("Expense not found");
      this.logger.log(`Expense deleted`, "ExpensesService");
    } catch (error) {
      this.logger.logError(error, "ExpensesService.delete", { id });
      throw error;
    }
  }
}

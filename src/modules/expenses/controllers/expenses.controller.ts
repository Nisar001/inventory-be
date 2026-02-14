import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { ExpensesService } from "../services/expenses.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";
import { CreateExpenseDto, ExpenseStatus } from "../dtos/create-expense.dto";

@ApiTags("Expenses")
@Controller("expenses")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ExpensesController {
  constructor(private expensesService: ExpensesService) {}

  @Post()
  @Roles("admin", "manager", "accountant")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create new expense" })
  @ApiResponse({ status: 201, description: "Expense created" })
  async create(@Body() createExpenseDto: CreateExpenseDto) {
    return await this.expensesService.create(createExpenseDto);
  }

  @Get()
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get all expenses" })
  @ApiResponse({ status: 200, description: "List of expenses" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("status") status?: string,
    @Query("category") category?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.expensesService.findAll(
      page,
      limit,
      status,
      category,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get(":id")
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get expense by ID" })
  @ApiResponse({ status: 200, description: "Expense details" })
  async findById(@Param("id") id: string) {
    return await this.expensesService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "accountant")
  @ApiOperation({ summary: "Update expense " })
  @ApiResponse({ status: 200, description: "Expense updated" })
  async update(@Param("id") id: string, @Body() updateExpenseDto: Partial<CreateExpenseDto>) {
    return await this.expensesService.update(id, updateExpenseDto);
  }

  @Put(":id/status")
  @Roles("admin", "manager", "accountant")
  @ApiOperation({ summary: "Update expense status" })
  @ApiResponse({ status: 200, description: "Status updated" })
  async updateStatus(@Param("id") id: string, @Body() body: { status: ExpenseStatus }) {
    return await this.expensesService.updateStatus(id, body.status);
  }

  @Put(":id/approve")
  @Roles("admin", "manager", "accountant")
  @ApiOperation({ summary: "Approve expense" })
  @ApiResponse({ status: 200, description: "Expense approved" })
  async approve(@Param("id") id: string) {
    return await this.expensesService.approveExpense(id);
  }

  @Put(":id/reject")
  @Roles("admin", "manager", "accountant")
  @ApiOperation({ summary: "Reject expense" })
  @ApiResponse({ status: 200, description: "Expense rejected" })
  async reject(@Param("id") id: string) {
    return await this.expensesService.rejectExpense(id);
  }

  @Put(":id/pay")
  @Roles("admin", "manager", "accountant")
  @ApiOperation({ summary: "Mark expense as paid" })
  @ApiResponse({ status: 200, description: "Expense marked as paid" })
  async markAsPaid(@Param("id") id: string) {
    return await this.expensesService.markAsPaid(id);
  }

  @Get("summary/total")
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get total expenses" })
  @ApiResponse({ status: 200, description: "Total amount" })
  async getTotal(@Query("category") category?: string, @Query("status") status?: string) {
    const total = await this.expensesService.getTotalByCategory(category, status);
    return { total };
  }

  @Get("summary/by-category")
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get expenses by category" })
  @ApiResponse({ status: 200, description: "Category breakdown" })
  async getCategoryBreakdown(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.expensesService.getCategoryBreakdown(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete expense" })
  @ApiResponse({ status: 200, description: "Expense deleted" })
  async delete(@Param("id") id: string) {
    await this.expensesService.delete(id);
    return { message: "Expense deleted successfully" };
  }
}

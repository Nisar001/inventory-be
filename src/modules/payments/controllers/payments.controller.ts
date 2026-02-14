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
  BadRequestException,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { PaymentsService } from "../services/payments.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";
import { CreatePaymentDto, PaymentStatus } from "../dtos/create-payment.dto";
import { UpdatePaymentDto } from "../dtos/update-payment.dto";

@ApiTags("Payments")
@Controller("payments")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post()
  @Roles("admin", "manager", "accountant")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create new payment" })
  @ApiResponse({ status: 201, description: "Payment created successfully" })
  async create(@Body() createPaymentDto: CreatePaymentDto) {
    return await this.paymentsService.create(createPaymentDto);
  }

  @Get()
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get all payments with filtering" })
  @ApiResponse({ status: 200, description: "List of payments" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("status") status?: string,
    @Query("method") method?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return await this.paymentsService.findAll(
      page,
      limit,
      status,
      method,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get("transaction/:transactionId")
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get payment by transaction ID" })
  @ApiResponse({ status: 200, description: "Payment details" })
  async findByTransactionId(@Param("transactionId") transactionId: string) {
    return await this.paymentsService.findByTransactionId(transactionId);
  }

  @Get(":id")
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get payment by ID" })
  @ApiResponse({ status: 200, description: "Payment details" })
  async findById(@Param("id") id: string) {
    return await this.paymentsService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "accountant")
  @ApiOperation({ summary: "Update payment details" })
  @ApiResponse({ status: 200, description: "Payment updated" })
  async update(@Param("id") id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    return await this.paymentsService.update(id, updatePaymentDto);
  }

  @Put(":id/status")
  @Roles("admin", "manager", "accountant")
  @ApiOperation({ summary: "Update payment status" })
  @ApiResponse({ status: 200, description: "Payment status updated" })
  async updateStatus(@Param("id") id: string, @Body() body: { status: PaymentStatus }) {
    if (!body.status || !Object.values(PaymentStatus).includes(body.status)) {
      throw new BadRequestException("Invalid payment status");
    }
    return await this.paymentsService.updateStatus(id, body.status);
  }

  @Post(":id/verify")
  @Roles("admin", "manager", "accountant")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Verify payment with gateway" })
  @ApiResponse({ status: 200, description: "Payment verified" })
  async verifyPayment(
    @Param("id") id: string,
    @Body() verificationData: { transactionId: string },
  ) {
    return await this.paymentsService.verifyPayment(id, verificationData);
  }

  @Post(":id/refund")
  @Roles("admin", "manager", "accountant")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Refund a payment" })
  @ApiResponse({ status: 200, description: "Payment refunded" })
  async refundPayment(@Param("id") id: string, @Body() body: { reason: string }) {
    return await this.paymentsService.refund(id, body.reason);
  }

  @Get("summary/by-status")
  @Roles("admin", "manager", "accountant", "viewer")
  @ApiOperation({ summary: "Get payment summary by status" })
  @ApiResponse({ status: 200, description: "Payment totals by status" })
  async getSummaryByStatus() {
    const pending = await this.paymentsService.getTotalByStatus(PaymentStatus.PENDING);
    const completed = await this.paymentsService.getTotalByStatus(PaymentStatus.COMPLETED);
    const failed = await this.paymentsService.getTotalByStatus(PaymentStatus.FAILED);
    const refunded = await this.paymentsService.getTotalByStatus(PaymentStatus.REFUNDED);

    return {
      pending,
      completed,
      failed,
      refunded,
      total: pending + completed + failed + refunded,
    };
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete payment record" })
  @ApiResponse({ status: 200, description: "Payment deleted" })
  async delete(@Param("id") id: string) {
    await this.paymentsService.delete(id);
    return { message: "Payment deleted successfully" };
  }
}

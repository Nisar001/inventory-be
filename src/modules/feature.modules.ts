import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { LoggerService } from "../common/logger/logger.service";

// Purchases Module
import { PurchaseOrder, PurchaseOrderSchema } from "./purchases/schemas/purchase-order.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: PurchaseOrder.name, schema: PurchaseOrderSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class PurchasesModule {}

// Sales Module
import { SalesOrder, SalesOrderSchema } from "./sales/schemas/sales-order.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: SalesOrder.name, schema: SalesOrderSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class SalesModule {}

// Stock Transfers
import {
  StockTransfer,
  StockTransferSchema,
} from "./stock-transfers/schemas/stock-transfer.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: StockTransfer.name, schema: StockTransferSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class StockTransfersModule {}

// Stock Adjustments
import {
  StockAdjustment,
  StockAdjustmentSchema,
} from "./stock-adjustments/schemas/stock-adjustment.schema";
@Module({
  imports: [
    MongooseModule.forFeature([{ name: StockAdjustment.name, schema: StockAdjustmentSchema }]),
  ],
  providers: [LoggerService],
  exports: [],
})
export class StockAdjustmentsModule {}

// Invoices
import { Invoice, InvoiceSchema } from "./invoices/schemas/invoice.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: Invoice.name, schema: InvoiceSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class InvoicesModule {}

// Payments
import { Payment, PaymentSchema } from "./payments/schemas/payment.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: Payment.name, schema: PaymentSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class PaymentsModule {}

// Returns
import { Return, ReturnSchema } from "./returns/schemas/return.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: Return.name, schema: ReturnSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class ReturnsModule {}

// Discounts
import { Discount, DiscountSchema } from "./discounts/schemas/discount.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: Discount.name, schema: DiscountSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class DiscountsModule {}

// Tax
import { Tax, TaxSchema } from "./tax/schemas/tax.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: Tax.name, schema: TaxSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class TaxModule {}

// Pricing
import { Pricing, PricingSchema } from "./pricing/schemas/pricing.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: Pricing.name, schema: PricingSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class PricingModule {}

// Expenses
import { Expense, ExpenseSchema } from "./expenses/schemas/expense.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: Expense.name, schema: ExpenseSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class ExpensesModule {}

// Audit Logs
import { AuditLog, AuditLogSchema } from "./audit-logs/schemas/audit-log.schema";
@Module({
  imports: [MongooseModule.forFeature([{ name: AuditLog.name, schema: AuditLogSchema }])],
  providers: [LoggerService],
  exports: [],
})
export class AuditLogsModule {}

// Reports
@Module({
  providers: [LoggerService],
})
export class ReportsModule {}

// Dashboard
@Module({
  providers: [LoggerService],
})
export class DashboardModule {}

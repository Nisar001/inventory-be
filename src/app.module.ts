import { Module, MiddlewareConsumer, NestModule } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DatabaseModule } from "./database/database.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { RolesModule } from "./modules/roles/roles.module";
import { ProductsModule } from "./modules/products/products.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { BrandsModule } from "./modules/brands/brands.module";
import { SuppliersModule } from "./modules/suppliers/suppliers.module";
import { CustomersModule } from "./modules/customers/customers.module";
import { WarehousesModule } from "./modules/warehouses/warehouses.module";
import { InventoryModule } from "./modules/inventory/inventory.module";
import { PurchasesModule } from "./modules/purchases/purchases.module";
import { SalesModule } from "./modules/sales/sales.module";
import { StockTransfersModule } from "./modules/stock-transfers/stock-transfers.module";
import { StockAdjustmentsModule } from "./modules/stock-adjustments/stock-adjustments.module";
import { InvoicesModule } from "./modules/invoices/invoices.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { ReturnsModule } from "./modules/returns/returns.module";
import { DiscountsModule } from "./modules/discounts/discounts.module";
import { TaxModule } from "./modules/tax/tax.module";
import { PricingModule } from "./modules/pricing/pricing.module";
import { ExpensesModule } from "./modules/expenses/expenses.module";
import { AuditLogsModule } from "./modules/audit-logs/audit-logs.module";
import { ReportsModule } from "./modules/reports/reports.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import {
  SanitizationMiddleware,
  TrimMiddleware,
} from "./common/middlewares/sanitization.middleware";
import { CacheModuleConfig } from "./services/cache/cache.module";
import { QueueModule } from "./queues/queue.module";
import { EmailModule } from "./services/email/email.module";
import { SmsModule } from "./services/sms/sms.module";
import { StorageModule } from "./services/storage/storage.module";
import { HealthModule } from "./health/health.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", ".env.local"],
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    RolesModule,
    ProductsModule,
    CategoriesModule,
    BrandsModule,
    SuppliersModule,
    CustomersModule,
    WarehousesModule,
    InventoryModule,
    PurchasesModule,
    SalesModule,
    StockTransfersModule,
    StockAdjustmentsModule,
    InvoicesModule,
    PaymentsModule,
    ReturnsModule,
    DiscountsModule,
    TaxModule,
    PricingModule,
    ExpensesModule,
    AuditLogsModule,
    ReportsModule,
    DashboardModule,
    CacheModuleConfig,
    QueueModule,
    EmailModule,
    SmsModule,
    StorageModule,
    HealthModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(SanitizationMiddleware, TrimMiddleware).forRoutes("*");
  }
}

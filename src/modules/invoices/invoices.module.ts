import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Invoice, InvoiceSchema } from "./schemas/invoice.schema";
import { InvoicesService } from "./services/invoices.service";
import { InvoicesController } from "./controllers/invoices.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Invoice.name, schema: InvoiceSchema }])],
  providers: [InvoicesService, LoggerService],
  controllers: [InvoicesController],
  exports: [InvoicesService],
})
export class InvoicesModule {}

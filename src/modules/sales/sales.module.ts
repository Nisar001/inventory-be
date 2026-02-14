import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { SalesOrder, SalesOrderSchema } from "./schemas/sales-order.schema";
import { SalesService } from "./services/sales.service";
import { SalesController } from "./controllers/sales.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: SalesOrder.name, schema: SalesOrderSchema }])],
  providers: [SalesService, LoggerService],
  controllers: [SalesController],
  exports: [SalesService],
})
export class SalesModule {}

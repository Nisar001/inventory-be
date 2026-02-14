import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { PurchaseOrder, PurchaseOrderSchema } from "./schemas/purchase-order.schema";
import { PurchasesService } from "./services/purchases.service";
import { PurchasesController } from "./controllers/purchases.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: PurchaseOrder.name, schema: PurchaseOrderSchema }])],
  providers: [PurchasesService, LoggerService],
  controllers: [PurchasesController],
  exports: [PurchasesService],
})
export class PurchasesModule {}

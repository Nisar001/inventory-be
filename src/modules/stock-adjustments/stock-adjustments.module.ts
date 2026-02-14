import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { StockAdjustment, StockAdjustmentSchema } from "./schemas/stock-adjustment.schema";
import { StockAdjustmentsService } from "./services/stock-adjustments.service";
import { StockAdjustmentsController } from "./controllers/stock-adjustments.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: StockAdjustment.name, schema: StockAdjustmentSchema }]),
  ],
  providers: [StockAdjustmentsService, LoggerService],
  controllers: [StockAdjustmentsController],
  exports: [StockAdjustmentsService],
})
export class StockAdjustmentsModule {}

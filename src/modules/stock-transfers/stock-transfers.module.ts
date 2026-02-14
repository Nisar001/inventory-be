import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { StockTransfer, StockTransferSchema } from "./schemas/stock-transfer.schema";
import { StockTransfersService } from "./services/stock-transfers.service";
import { StockTransfersController } from "./controllers/stock-transfers.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: StockTransfer.name, schema: StockTransferSchema }])],
  providers: [StockTransfersService, LoggerService],
  controllers: [StockTransfersController],
  exports: [StockTransfersService],
})
export class StockTransfersModule {}

import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Inventory, InventorySchema } from "./schemas/inventory.schema";
import { InventoryService } from "./services/inventory.service";
import { InventoryController } from "./controllers/inventory.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Inventory.name, schema: InventorySchema }])],
  providers: [InventoryService, LoggerService],
  controllers: [InventoryController],
  exports: [InventoryService],
})
export class InventoryModule {}

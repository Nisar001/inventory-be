import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Warehouse, WarehouseSchema } from "./schemas/warehouse.schema";
import { WarehousesService } from "./services/warehouses.service";
import { WarehousesController } from "./controllers/warehouses.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Warehouse.name, schema: WarehouseSchema }])],
  providers: [WarehousesService, LoggerService],
  controllers: [WarehousesController],
  exports: [WarehousesService],
})
export class WarehousesModule {}

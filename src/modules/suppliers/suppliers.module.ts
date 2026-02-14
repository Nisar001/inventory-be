import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Supplier, SupplierSchema } from "./schemas/supplier.schema";
import { SuppliersService } from "./services/suppliers.service";
import { SuppliersController } from "./controllers/suppliers.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Supplier.name, schema: SupplierSchema }])],
  providers: [SuppliersService, LoggerService],
  controllers: [SuppliersController],
  exports: [SuppliersService],
})
export class SuppliersModule {}

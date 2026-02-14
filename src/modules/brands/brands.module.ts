import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Brand, BrandSchema } from "./schemas/brand.schema";
import { Supplier, SupplierSchema } from "../suppliers/schemas/supplier.schema";
import { Customer, CustomerSchema } from "../customers/schemas/customer.schema";
import { Warehouse, WarehouseSchema } from "../warehouses/schemas/warehouse.schema";
import { Inventory, InventorySchema } from "../inventory/schemas/inventory.schema";
import { LoggerService } from "../../common/logger/logger.service";

// Import service and controller for Brands
import { BrandsService } from "./services/brands.service";
import { BrandsController } from "./controllers/brands.controller";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Brand.name, schema: BrandSchema },
      { name: Supplier.name, schema: SupplierSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: Warehouse.name, schema: WarehouseSchema },
      { name: Inventory.name, schema: InventorySchema },
    ]),
  ],
  providers: [BrandsService, LoggerService],
  controllers: [BrandsController],
  exports: [BrandsService],
})
export class BrandsModule {}

// Suppliers
import { SuppliersService } from "../suppliers/services/suppliers.service";
import { SuppliersController } from "../suppliers/controllers/suppliers.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Supplier.name, schema: SupplierSchema }])],
  providers: [SuppliersService, LoggerService],
  controllers: [SuppliersController],
  exports: [SuppliersService],
})
export class SuppliersModule {}

// Customers
import { CustomersService } from "../customers/services/customers.service";
import { CustomersController } from "../customers/controllers/customers.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Customer.name, schema: CustomerSchema }])],
  providers: [CustomersService, LoggerService],
  controllers: [CustomersController],
  exports: [CustomersService],
})
export class CustomersModule {}

// Warehouses
import { WarehousesService } from "../warehouses/services/warehouses.service";
import { WarehousesController } from "../warehouses/controllers/warehouses.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Warehouse.name, schema: WarehouseSchema }])],
  providers: [WarehousesService, LoggerService],
  controllers: [WarehousesController],
  exports: [WarehousesService],
})
export class WarehousesModule {}

// Inventory
import { InventoryService } from "../inventory/services/inventory.service";
import { InventoryController } from "../inventory/controllers/inventory.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Inventory.name, schema: InventorySchema }])],
  providers: [InventoryService, LoggerService],
  controllers: [InventoryController],
  exports: [InventoryService],
})
export class InventoryModule {}

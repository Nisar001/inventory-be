import { Module, Injectable } from "@nestjs/common";
import { MongooseModule, InjectModel } from "@nestjs/mongoose";
import { Supplier, SupplierSchema } from "./suppliers/schemas/supplier.schema";
import { Customer, CustomerSchema } from "./customers/schemas/customer.schema";
import { Warehouse, WarehouseSchema } from "./warehouses/schemas/warehouse.schema";
import { Inventory, InventorySchema } from "./inventory/schemas/inventory.schema";
import { LoggerService } from "../common/logger/logger.service";
import { BaseService } from "../common/base/base.service";

// Suppliers modules
@Injectable()
export class SuppliersService extends BaseService<any> {
  constructor(@InjectModel(Supplier.name) model: any, logger: LoggerService) {
    super(model, logger, "Supplier");
  }
}

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "./auth/guards/jwt-auth.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Suppliers")
@Controller("suppliers")
@UseGuards(JwtAuthGuard)
export class SuppliersController {
  constructor(private service: SuppliersService) {}
  @Post()
  @Roles("admin", "manager")
  @HttpCode(201)
  @ApiBearerAuth()
  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }
  @Get() @ApiBearerAuth() async findAll(
    @Query("page") p: number = 1,
    @Query("limit") l: number = 20,
  ) {
    return await this.service.findAll(p, l);
  }
  @Get(":id") @ApiBearerAuth() async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }
  @Put(":id") @Roles("admin", "manager") @ApiBearerAuth() async update(
    @Param("id") id: string,
    @Body() dto: any,
  ) {
    return await this.service.update(id, dto);
  }
  @Delete(":id") @Roles("admin") @HttpCode(200) @ApiBearerAuth() async delete(
    @Param("id") id: string,
  ) {
    return await this.service.delete(id);
  }
}

@Module({
  imports: [MongooseModule.forFeature([{ name: Supplier.name, schema: SupplierSchema }])],
  providers: [SuppliersService, LoggerService],
  controllers: [SuppliersController],
  exports: [SuppliersService],
})
export class SuppliersModule {}

// Customers
@Injectable()
export class CustomersService extends BaseService<any> {
  constructor(@InjectModel(Customer.name) model: any, logger: LoggerService) {
    super(model, logger, "Customer");
  }
}

@ApiTags("Customers")
@Controller("customers")
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private service: CustomersService) {}
  @Post()
  @Roles("admin", "manager", "supervisor")
  @HttpCode(201)
  @ApiBearerAuth()
  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }
  @Get() @ApiBearerAuth() async findAll(
    @Query("page") p: number = 1,
    @Query("limit") l: number = 20,
  ) {
    return await this.service.findAll(p, l);
  }
  @Get(":id") @ApiBearerAuth() async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }
  @Put(":id")
  @Roles("admin", "manager", "supervisor")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() dto: any) {
    return await this.service.update(id, dto);
  }
  @Delete(":id") @Roles("admin") @HttpCode(200) @ApiBearerAuth() async delete(
    @Param("id") id: string,
  ) {
    return await this.service.delete(id);
  }
}

@Module({
  imports: [MongooseModule.forFeature([{ name: Customer.name, schema: CustomerSchema }])],
  providers: [CustomersService, LoggerService],
  controllers: [CustomersController],
  exports: [CustomersService],
})
export class CustomersModule {}

// Warehouses
@Injectable()
export class WarehousesService extends BaseService<any> {
  constructor(@InjectModel(Warehouse.name) model: any, logger: LoggerService) {
    super(model, logger, "Warehouse");
  }
}

@ApiTags("Warehouses")
@Controller("warehouses")
@UseGuards(JwtAuthGuard)
export class WarehousesController {
  constructor(private service: WarehousesService) {}
  @Post()
  @Roles("admin", "manager")
  @HttpCode(201)
  @ApiBearerAuth()
  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }
  @Get() @ApiBearerAuth() async findAll(
    @Query("page") p: number = 1,
    @Query("limit") l: number = 20,
  ) {
    return await this.service.findAll(p, l);
  }
  @Get(":id") @ApiBearerAuth() async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }
  @Put(":id") @Roles("admin", "manager") @ApiBearerAuth() async update(
    @Param("id") id: string,
    @Body() dto: any,
  ) {
    return await this.service.update(id, dto);
  }
  @Delete(":id") @Roles("admin") @HttpCode(200) @ApiBearerAuth() async delete(
    @Param("id") id: string,
  ) {
    return await this.service.delete(id);
  }
}

@Module({
  imports: [MongooseModule.forFeature([{ name: Warehouse.name, schema: WarehouseSchema }])],
  providers: [WarehousesService, LoggerService],
  controllers: [WarehousesController],
  exports: [WarehousesService],
})
export class WarehousesModule {}

// Inventory
@Injectable()
export class InventoryService extends BaseService<any> {
  constructor(@InjectModel(Inventory.name) model: any, logger: LoggerService) {
    super(model, logger, "Inventory");
  }
}

@ApiTags("Inventory")
@Controller("inventory")
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private service: InventoryService) {}
  @Get() @ApiBearerAuth() async findAll(
    @Query("page") p: number = 1,
    @Query("limit") l: number = 20,
  ) {
    return await this.service.findAll(p, l);
  }
  @Get(":id") @ApiBearerAuth() async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }
  @Put(":id") @Roles("admin", "manager") @ApiBearerAuth() async update(
    @Param("id") id: string,
    @Body() dto: any,
  ) {
    return await this.service.update(id, dto);
  }
}

@Module({
  imports: [MongooseModule.forFeature([{ name: Inventory.name, schema: InventorySchema }])],
  providers: [InventoryService, LoggerService],
  controllers: [InventoryController],
  exports: [InventoryService],
})
export class InventoryModule {}

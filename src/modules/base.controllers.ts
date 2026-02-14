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
  constructor(private service: any) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(201)
  @ApiBearerAuth()
  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }

  @Get()
  @ApiBearerAuth()
  async findAll(@Query("page") page: number = 1, @Query("limit") limit: number = 20) {
    return await this.service.findAll(page, limit);
  }

  @Get(":id")
  @ApiBearerAuth()
  async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() dto: any) {
    return await this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("admin")
  @HttpCode(200)
  @ApiBearerAuth()
  async delete(@Param("id") id: string) {
    return await this.service.delete(id);
  }
}

@ApiTags("Customers")
@Controller("customers")
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private service: any) {}

  @Post()
  @Roles("admin", "manager", "supervisor")
  @HttpCode(201)
  @ApiBearerAuth()
  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }

  @Get()
  @ApiBearerAuth()
  async findAll(@Query("page") page: number = 1, @Query("limit") limit: number = 20) {
    return await this.service.findAll(page, limit);
  }

  @Get(":id")
  @ApiBearerAuth()
  async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "supervisor")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() dto: any) {
    return await this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("admin")
  @HttpCode(200)
  @ApiBearerAuth()
  async delete(@Param("id") id: string) {
    return await this.service.delete(id);
  }
}

@ApiTags("Warehouses")
@Controller("warehouses")
@UseGuards(JwtAuthGuard)
export class WarehousesController {
  constructor(private service: any) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(201)
  @ApiBearerAuth()
  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }

  @Get()
  @ApiBearerAuth()
  async findAll(@Query("page") page: number = 1, @Query("limit") limit: number = 20) {
    return await this.service.findAll(page, limit);
  }

  @Get(":id")
  @ApiBearerAuth()
  async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() dto: any) {
    return await this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("admin")
  @HttpCode(200)
  @ApiBearerAuth()
  async delete(@Param("id") id: string) {
    return await this.service.delete(id);
  }
}

@ApiTags("Inventory")
@Controller("inventory")
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private service: any) {}

  @Get()
  @ApiBearerAuth()
  async findAll(@Query("page") page: number = 1, @Query("limit") limit: number = 20) {
    return await this.service.findAll(page, limit);
  }

  @Get(":id")
  @ApiBearerAuth()
  async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() dto: any) {
    return await this.service.update(id, dto);
  }
}

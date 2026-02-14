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
  HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { WarehousesService } from "../services/warehouses.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Warehouses")
@Controller("warehouses")
@UseGuards(JwtAuthGuard, RolesGuard)
export class WarehousesController {
  constructor(private warehousesService: WarehousesService) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create warehouse" })
  @ApiResponse({ status: 201, description: "Warehouse created successfully" })
  async create(@Body() createWarehouseDto: any) {
    return await this.warehousesService.create(createWarehouseDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all warehouses" })
  @ApiResponse({
    status: 200,
    description: "Warehouses retrieved successfully",
  })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("search") search?: string,
  ) {
    return await this.warehousesService.findAll(page, limit, search);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get warehouse by ID" })
  @ApiResponse({ status: 200, description: "Warehouse retrieved successfully" })
  async findById(@Param("id") id: string) {
    return await this.warehousesService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update warehouse" })
  @ApiResponse({ status: 200, description: "Warehouse updated successfully" })
  async update(@Param("id") id: string, @Body() updateWarehouseDto: any) {
    return await this.warehousesService.update(id, updateWarehouseDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete warehouse" })
  @ApiResponse({ status: 200, description: "Warehouse deleted successfully" })
  async delete(@Param("id") id: string) {
    return await this.warehousesService.delete(id);
  }
}

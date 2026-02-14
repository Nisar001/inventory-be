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
import { InventoryService } from "../services/inventory.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Inventory")
@Controller("inventory")
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Post()
  @Roles("admin", "manager", "warehouse")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create inventory record" })
  @ApiResponse({ status: 201, description: "Inventory created successfully" })
  async create(@Body() createInventoryDto: any) {
    return await this.inventoryService.create(createInventoryDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all inventory records" })
  @ApiResponse({ status: 200, description: "Inventory retrieved successfully" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("warehouse") warehouse?: string,
    @Query("product") product?: string,
  ) {
    return await this.inventoryService.findAll(page, limit, warehouse, product);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get inventory by ID" })
  @ApiResponse({ status: 200, description: "Inventory retrieved successfully" })
  async findById(@Param("id") id: string) {
    return await this.inventoryService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "warehouse")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update inventory" })
  @ApiResponse({ status: 200, description: "Inventory updated successfully" })
  async update(@Param("id") id: string, @Body() updateInventoryDto: any) {
    return await this.inventoryService.update(id, updateInventoryDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete inventory" })
  @ApiResponse({ status: 200, description: "Inventory deleted successfully" })
  async delete(@Param("id") id: string) {
    return await this.inventoryService.delete(id);
  }
}

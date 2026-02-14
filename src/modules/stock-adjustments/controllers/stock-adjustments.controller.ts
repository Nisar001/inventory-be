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
import { StockAdjustmentsService } from "../services/stock-adjustments.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Stock Adjustments")
@Controller("stock-adjustments")
@UseGuards(JwtAuthGuard, RolesGuard)
export class StockAdjustmentsController {
  constructor(private stockAdjustmentsService: StockAdjustmentsService) {}

  @Post()
  @Roles("admin", "manager", "warehouse")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create stock adjustment" })
  @ApiResponse({
    status: 201,
    description: "Stock adjustment created successfully",
  })
  async create(@Body() createStockAdjustmentDto: any) {
    return await this.stockAdjustmentsService.create(createStockAdjustmentDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all stock adjustments" })
  @ApiResponse({
    status: 200,
    description: "Stock adjustments retrieved successfully",
  })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("reason") reason?: string,
    @Query("warehouse") warehouse?: string,
  ) {
    return await this.stockAdjustmentsService.findAll(page, limit, reason, warehouse);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get stock adjustment by ID" })
  @ApiResponse({
    status: 200,
    description: "Stock adjustment retrieved successfully",
  })
  async findById(@Param("id") id: string) {
    return await this.stockAdjustmentsService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "warehouse")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update stock adjustment" })
  @ApiResponse({
    status: 200,
    description: "Stock adjustment updated successfully",
  })
  async update(@Param("id") id: string, @Body() updateStockAdjustmentDto: any) {
    return await this.stockAdjustmentsService.update(id, updateStockAdjustmentDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete stock adjustment" })
  @ApiResponse({
    status: 200,
    description: "Stock adjustment deleted successfully",
  })
  async delete(@Param("id") id: string) {
    return await this.stockAdjustmentsService.delete(id);
  }
}

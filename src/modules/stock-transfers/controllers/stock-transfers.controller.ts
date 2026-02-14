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
import { StockTransfersService } from "../services/stock-transfers.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Stock Transfers")
@Controller("stock-transfers")
@UseGuards(JwtAuthGuard, RolesGuard)
export class StockTransfersController {
  constructor(private stockTransfersService: StockTransfersService) {}

  @Post()
  @Roles("admin", "manager", "warehouse")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create stock transfer" })
  @ApiResponse({
    status: 201,
    description: "Stock transfer created successfully",
  })
  async create(@Body() createStockTransferDto: any) {
    return await this.stockTransfersService.create(createStockTransferDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all stock transfers" })
  @ApiResponse({
    status: 200,
    description: "Stock transfers retrieved successfully",
  })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("status") status?: string,
  ) {
    return await this.stockTransfersService.findAll(page, limit, status);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get stock transfer by ID" })
  @ApiResponse({
    status: 200,
    description: "Stock transfer retrieved successfully",
  })
  async findById(@Param("id") id: string) {
    return await this.stockTransfersService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "warehouse")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update stock transfer" })
  @ApiResponse({
    status: 200,
    description: "Stock transfer updated successfully",
  })
  async update(@Param("id") id: string, @Body() updateStockTransferDto: any) {
    return await this.stockTransfersService.update(id, updateStockTransferDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete stock transfer" })
  @ApiResponse({
    status: 200,
    description: "Stock transfer deleted successfully",
  })
  async delete(@Param("id") id: string) {
    return await this.stockTransfersService.delete(id);
  }
}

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
import { PurchasesService } from "../services/purchases.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Purchases")
@Controller("purchases")
@UseGuards(JwtAuthGuard, RolesGuard)
export class PurchasesController {
  constructor(private purchasesService: PurchasesService) {}

  @Post()
  @Roles("admin", "manager", "procurement")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create purchase order" })
  @ApiResponse({
    status: 201,
    description: "Purchase order created successfully",
  })
  async create(@Body() createPurchaseDto: any) {
    return await this.purchasesService.create(createPurchaseDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all purchase orders" })
  @ApiResponse({
    status: 200,
    description: "Purchase orders retrieved successfully",
  })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("status") status?: string,
    @Query("supplier") supplier?: string,
  ) {
    return await this.purchasesService.findAll(page, limit, status, supplier);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get purchase order by ID" })
  @ApiResponse({
    status: 200,
    description: "Purchase order retrieved successfully",
  })
  async findById(@Param("id") id: string) {
    return await this.purchasesService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "procurement")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update purchase order" })
  @ApiResponse({
    status: 200,
    description: "Purchase order updated successfully",
  })
  async update(@Param("id") id: string, @Body() updatePurchaseDto: any) {
    return await this.purchasesService.update(id, updatePurchaseDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete purchase order" })
  @ApiResponse({
    status: 200,
    description: "Purchase order deleted successfully",
  })
  async delete(@Param("id") id: string) {
    return await this.purchasesService.delete(id);
  }
}

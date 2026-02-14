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
import { PricingService } from "../services/pricing.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";
import {
  CreatePricingDto,
  UpdatePricingDto,
  BulkPricingUpdateDto,
} from "../dtos/create-pricing.dto";

@ApiTags("Pricing")
@Controller("pricing")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PricingController {
  constructor(private pricingService: PricingService) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create product pricing" })
  @ApiResponse({ status: 201, description: "Pricing created" })
  async create(@Body() createPricingDto: CreatePricingDto) {
    return await this.pricingService.create(createPricingDto);
  }

  @Get()
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get all pricing configurations" })
  @ApiResponse({ status: 200, description: "List of pricings" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("isActive") isActive?: string,
  ) {
    const isActiveFilter = isActive === "true" ? true : isActive === "false" ? false : undefined;
    return await this.pricingService.findAll(page, limit, isActiveFilter);
  }

  @Get(":id")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get pricing by ID" })
  @ApiResponse({ status: 200, description: "Pricing details" })
  async findById(@Param("id") id: string) {
    return await this.pricingService.findById(id);
  }

  @Get("product/:productId")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get pricing by product ID" })
  @ApiResponse({ status: 200, description: "Pricing details" })
  async findByProductId(@Param("productId") productId: string) {
    return await this.pricingService.findByProductId(productId);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiOperation({ summary: "Update pricing configuration" })
  @ApiResponse({ status: 200, description: "Pricing updated" })
  async update(@Param("id") id: string, @Body() updatePricingDto: UpdatePricingDto) {
    return await this.pricingService.update(id, updatePricingDto);
  }

  @Post("get-price/:productId")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get current price for product" })
  @ApiResponse({ status: 200, description: "Price calculation" })
  async getPrice(@Param("productId") productId: string, @Body() body: { quantity?: number }) {
    return await this.pricingService.getPrice(productId, body.quantity || 1);
  }

  @Post("get-multiple-prices")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get prices for multiple products" })
  @ApiResponse({ status: 200, description: "Prices for products" })
  async getPrices(@Body() body: { productIds: string[]; quantity?: number }) {
    return await this.pricingService.getPrices(body.productIds, body.quantity || 1);
  }

  @Post(":id/calculate-margin")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Calculate margin for pricing" })
  @ApiResponse({ status: 200, description: "Margin calculation" })
  async calculateMargin(@Param("id") id: string) {
    return await this.pricingService.calculateMargin(id);
  }

  @Post("bulk/update")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Bulk update pricing" })
  @ApiResponse({ status: 200, description: "Bulk update completed" })
  async bulkUpdate(@Body() bulkUpdateDto: BulkPricingUpdateDto) {
    return await this.pricingService.bulkUpdate(bulkUpdateDto);
  }

  @Put(":id/toggle")
  @Roles("admin", "manager")
  @ApiOperation({ summary: "Toggle pricing active status" })
  @ApiResponse({ status: 200, description: "Pricing toggled" })
  async toggleActive(@Param("id") id: string) {
    return await this.pricingService.toggleActive(id);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete pricing" })
  @ApiResponse({ status: 200, description: "Pricing deleted" })
  async delete(@Param("id") id: string) {
    await this.pricingService.delete(id);
    return { message: "Pricing deleted successfully" };
  }
}

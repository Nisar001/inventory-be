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
import { DiscountsService } from "../services/discounts.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";
import { CreateDiscountDto } from "../dtos/create-discount.dto";
import { UpdateDiscountDto } from "../dtos/update-discount.dto";

@ApiTags("Discounts")
@Controller("discounts")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DiscountsController {
  constructor(private discountsService: DiscountsService) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create new discount" })
  @ApiResponse({ status: 201, description: "Discount created" })
  async create(@Body() createDiscountDto: CreateDiscountDto) {
    return await this.discountsService.create(createDiscountDto);
  }

  @Get()
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get all discounts" })
  @ApiResponse({ status: 200, description: "List of discounts" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("isActive") isActive?: string,
    @Query("search") search?: string,
  ) {
    const isActiveFilter = isActive === "true" ? true : isActive === "false" ? false : undefined;
    return await this.discountsService.findAll(page, limit, isActiveFilter, search);
  }

  @Get(":id")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get discount by ID" })
  @ApiResponse({ status: 200, description: "Discount details" })
  async findById(@Param("id") id: string) {
    return await this.discountsService.findById(id);
  }

  @Get("code/:code")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get discount by code" })
  @ApiResponse({ status: 200, description: "Discount details" })
  async findByCode(@Param("code") code: string) {
    return await this.discountsService.findByCode(code);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiOperation({ summary: "Update discount" })
  @ApiResponse({ status: 200, description: "Discount updated" })
  async update(@Param("id") id: string, @Body() updateDiscountDto: UpdateDiscountDto) {
    return await this.discountsService.update(id, updateDiscountDto);
  }

  @Post("apply/:code")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Calculate discount for amount" })
  @ApiResponse({ status: 200, description: "Discount calculation" })
  async applyDiscount(@Param("code") code: string, @Body() body: { amount: number }) {
    return await this.discountsService.calculateDiscount(code, body.amount);
  }

  @Post("apply-bulk")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Apply discount to multiple amounts" })
  @ApiResponse({ status: 200, description: "Bulk discount calculations" })
  async applyBulkDiscount(@Body() body: { code: string; amounts: number[] }) {
    return await this.discountsService.bulkApplyDiscount(body.code, body.amounts);
  }

  @Put(":id/toggle")
  @Roles("admin", "manager")
  @ApiOperation({ summary: "Toggle discount active status" })
  @ApiResponse({ status: 200, description: "Discount toggled" })
  async toggleActive(@Param("id") id: string) {
    return await this.discountsService.toggleActive(id);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete discount" })
  @ApiResponse({ status: 200, description: "Discount deleted" })
  async delete(@Param("id") id: string) {
    await this.discountsService.delete(id);
    return { message: "Discount deleted successfully" };
  }
}

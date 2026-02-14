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
import { TaxService } from "../services/tax.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";
import { CreateTaxDto, UpdateTaxDto, CalculateTaxDto } from "../dtos/create-tax.dto";

@ApiTags("Tax")
@Controller("tax")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class TaxController {
  constructor(private taxService: TaxService) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create new tax configuration" })
  @ApiResponse({ status: 201, description: "Tax created" })
  async create(@Body() createTaxDto: CreateTaxDto) {
    return await this.taxService.create(createTaxDto);
  }

  @Get()
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get all tax configurations" })
  @ApiResponse({ status: 200, description: "List of taxes" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("isActive") isActive?: string,
  ) {
    const isActiveFilter = isActive === "true" ? true : isActive === "false" ? false : undefined;
    return await this.taxService.findAll(page, limit, isActiveFilter);
  }

  @Get("active/all")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get all active taxes" })
  @ApiResponse({ status: 200, description: "List of active taxes" })
  async getAllActiveTaxes() {
    return await this.taxService.getAllActiveTaxes();
  }

  @Get(":id")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get tax by ID" })
  @ApiResponse({ status: 200, description: "Tax details" })
  async findById(@Param("id") id: string) {
    return await this.taxService.findById(id);
  }

  @Get("by-name/:name")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get tax by name" })
  @ApiResponse({ status: 200, description: "Tax details" })
  async findByName(@Param("name") name: string) {
    return await this.taxService.findByName(name);
  }

  @Get("by-code/:code")
  @Roles("admin", "manager", "viewer")
  @ApiOperation({ summary: "Get tax by code" })
  @ApiResponse({ status: 200, description: "Tax details" })
  async findByCode(@Param("code") code: string) {
    return await this.taxService.findByCode(code);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiOperation({ summary: "Update tax configuration" })
  @ApiResponse({ status: 200, description: "Tax updated" })
  async update(@Param("id") id: string, @Body() updateTaxDto: UpdateTaxDto) {
    return await this.taxService.update(id, updateTaxDto);
  }

  @Post("calculate")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Calculate tax on amount" })
  @ApiResponse({ status: 200, description: "Tax calculation" })
  async calculateTax(@Body() calculateTaxDto: CalculateTaxDto) {
    return await this.taxService.calculateTax(calculateTaxDto);
  }

  @Post("calculate-multiple")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Calculate multiple taxes" })
  @ApiResponse({ status: 200, description: "Multiple tax calculation" })
  async calculateMultipleTaxes(@Body() body: { amount: number; taxIds: string[] }) {
    return await this.taxService.calculateMultipleTaxes(body.amount, body.taxIds);
  }

  @Post("calculate-inclusive")
  @Roles("admin", "manager", "viewer")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Calculate inclusive tax" })
  @ApiResponse({ status: 200, description: "Inclusive tax calculation" })
  async calculateInclusiveTax(@Body() body: { totalAmount: number; taxId: string }) {
    return await this.taxService.calculateInclusiveTax(body.totalAmount, body.taxId);
  }

  @Put(":id/toggle")
  @Roles("admin", "manager")
  @ApiOperation({ summary: "Toggle tax active status" })
  @ApiResponse({ status: 200, description: "Tax toggled" })
  async toggleActive(@Param("id") id: string) {
    return await this.taxService.toggleActive(id);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete tax configuration" })
  @ApiResponse({ status: 200, description: "Tax deleted" })
  async delete(@Param("id") id: string) {
    await this.taxService.delete(id);
    return { message: "Tax configuration deleted successfully" };
  }
}

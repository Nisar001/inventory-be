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
import { SalesService } from "../services/sales.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Sales")
@Controller("sales")
@UseGuards(JwtAuthGuard, RolesGuard)
export class SalesController {
  constructor(private salesService: SalesService) {}

  @Post()
  @Roles("admin", "manager", "sales")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create sales order" })
  @ApiResponse({ status: 201, description: "Sales order created successfully" })
  async create(@Body() createSalesDto: any) {
    return await this.salesService.create(createSalesDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all sales orders" })
  @ApiResponse({
    status: 200,
    description: "Sales orders retrieved successfully",
  })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("status") status?: string,
    @Query("customer") customer?: string,
  ) {
    return await this.salesService.findAll(page, limit, status, customer);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get sales order by ID" })
  @ApiResponse({
    status: 200,
    description: "Sales order retrieved successfully",
  })
  async findById(@Param("id") id: string) {
    return await this.salesService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "sales")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update sales order" })
  @ApiResponse({ status: 200, description: "Sales order updated successfully" })
  async update(@Param("id") id: string, @Body() updateSalesDto: any) {
    return await this.salesService.update(id, updateSalesDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete sales order" })
  @ApiResponse({ status: 200, description: "Sales order deleted successfully" })
  async delete(@Param("id") id: string) {
    return await this.salesService.delete(id);
  }
}

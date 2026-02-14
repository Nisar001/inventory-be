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
import { SuppliersService } from "../services/suppliers.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Suppliers")
@Controller("suppliers")
@UseGuards(JwtAuthGuard, RolesGuard)
export class SuppliersController {
  constructor(private suppliersService: SuppliersService) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create supplier" })
  @ApiResponse({ status: 201, description: "Supplier created successfully" })
  async create(@Body() createSupplierDto: any) {
    return await this.suppliersService.create(createSupplierDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all suppliers" })
  @ApiResponse({ status: 200, description: "Suppliers retrieved successfully" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("search") search?: string,
  ) {
    return await this.suppliersService.findAll(page, limit, search);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get supplier by ID" })
  @ApiResponse({ status: 200, description: "Supplier retrieved successfully" })
  async findById(@Param("id") id: string) {
    return await this.suppliersService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update supplier" })
  @ApiResponse({ status: 200, description: "Supplier updated successfully" })
  async update(@Param("id") id: string, @Body() updateSupplierDto: any) {
    return await this.suppliersService.update(id, updateSupplierDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete supplier" })
  @ApiResponse({ status: 200, description: "Supplier deleted successfully" })
  async delete(@Param("id") id: string) {
    return await this.suppliersService.delete(id);
  }
}

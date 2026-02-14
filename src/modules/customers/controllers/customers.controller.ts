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
import { CustomersService } from "../services/customers.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Customers")
@Controller("customers")
@UseGuards(JwtAuthGuard, RolesGuard)
export class CustomersController {
  constructor(private customersService: CustomersService) {}

  @Post()
  @Roles("admin", "manager", "sales")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create customer" })
  @ApiResponse({ status: 201, description: "Customer created successfully" })
  async create(@Body() createCustomerDto: any) {
    return await this.customersService.create(createCustomerDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all customers" })
  @ApiResponse({ status: 200, description: "Customers retrieved successfully" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("search") search?: string,
  ) {
    return await this.customersService.findAll(page, limit, search);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get customer by ID" })
  @ApiResponse({ status: 200, description: "Customer retrieved successfully" })
  async findById(@Param("id") id: string) {
    return await this.customersService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "sales")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update customer" })
  @ApiResponse({ status: 200, description: "Customer updated successfully" })
  async update(@Param("id") id: string, @Body() updateCustomerDto: any) {
    return await this.customersService.update(id, updateCustomerDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete customer" })
  @ApiResponse({ status: 200, description: "Customer deleted successfully" })
  async delete(@Param("id") id: string) {
    return await this.customersService.delete(id);
  }
}

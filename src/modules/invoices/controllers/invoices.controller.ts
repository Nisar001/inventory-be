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
import { InvoicesService } from "../services/invoices.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Invoices")
@Controller("invoices")
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvoicesController {
  constructor(private invoicesService: InvoicesService) {}

  @Post()
  @Roles("admin", "manager", "sales", "accounting")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create invoice" })
  @ApiResponse({ status: 201, description: "Invoice created successfully" })
  async create(@Body() createInvoiceDto: any) {
    return await this.invoicesService.create(createInvoiceDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all invoices" })
  @ApiResponse({ status: 200, description: "Invoices retrieved successfully" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("status") status?: string,
    @Query("customer") customer?: string,
  ) {
    return await this.invoicesService.findAll(page, limit, status, customer);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get invoice by ID" })
  @ApiResponse({ status: 200, description: "Invoice retrieved successfully" })
  async findById(@Param("id") id: string) {
    return await this.invoicesService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "sales", "accounting")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update invoice" })
  @ApiResponse({ status: 200, description: "Invoice updated successfully" })
  async update(@Param("id") id: string, @Body() updateInvoiceDto: any) {
    return await this.invoicesService.update(id, updateInvoiceDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete invoice" })
  @ApiResponse({ status: 200, description: "Invoice deleted successfully" })
  async delete(@Param("id") id: string) {
    return await this.invoicesService.delete(id);
  }
}

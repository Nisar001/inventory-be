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
import { ReturnsService } from "../services/returns.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Returns")
@Controller("returns")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReturnsController {
  constructor(private returnsService: ReturnsService) {}

  @Post()
  @Roles("admin", "manager", "sales")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create return" })
  @ApiResponse({ status: 201, description: "Return created successfully" })
  async create(@Body() createReturnDto: any) {
    return await this.returnsService.create(createReturnDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all returns" })
  @ApiResponse({ status: 200, description: "Returns retrieved successfully" })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("returnType") returnType?: string,
    @Query("status") status?: string,
  ) {
    return await this.returnsService.findAll(page, limit, returnType, status);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get return by ID" })
  @ApiResponse({ status: 200, description: "Return retrieved successfully" })
  async findById(@Param("id") id: string) {
    return await this.returnsService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager", "sales")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update return" })
  @ApiResponse({ status: 200, description: "Return updated successfully" })
  async update(@Param("id") id: string, @Body() updateReturnDto: any) {
    return await this.returnsService.update(id, updateReturnDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete return" })
  @ApiResponse({ status: 200, description: "Return deleted successfully" })
  async delete(@Param("id") id: string) {
    return await this.returnsService.delete(id);
  }
}

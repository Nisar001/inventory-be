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
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { ProductsService } from "../services/products.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Products")
@Controller("products")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Post()
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  async create(@Body() createProductDto: any) {
    return await this.productsService.create(createProductDto);
  }

  @Get()
  @ApiBearerAuth()
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("search") search?: string,
    @Query("category") category?: string,
  ) {
    return await this.productsService.findAll(page, limit, search, category);
  }

  @Get(":id")
  @ApiBearerAuth()
  async findById(@Param("id") id: string) {
    return await this.productsService.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() updateProductDto: any) {
    return await this.productsService.update(id, updateProductDto);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  async delete(@Param("id") id: string) {
    return await this.productsService.delete(id);
  }
}

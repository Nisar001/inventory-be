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
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { CategoriesService } from "../services/categories.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Categories")
@Controller("categories")
@UseGuards(JwtAuthGuard)
export class CategoriesController {
  constructor(private service: CategoriesService) {}

  @Post()
  @Roles("admin", "manager")
  @ApiBearerAuth()
  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }

  @Get()
  @ApiBearerAuth()
  async findAll(@Query("page") page: number = 1, @Query("limit") limit: number = 20) {
    return await this.service.findAll(page, limit);
  }

  @Get(":id")
  @ApiBearerAuth()
  async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }

  @Put(":id")
  @Roles("admin", "manager")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() dto: any) {
    return await this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("admin")
  @HttpCode(200)
  @ApiBearerAuth()
  async delete(@Param("id") id: string) {
    return await this.service.delete(id);
  }
}

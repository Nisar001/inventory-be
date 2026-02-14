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
import { RolesService } from "../services/roles.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Roles")
@Controller("roles")
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  constructor(private rolesService: RolesService) {}

  @Post()
  @Roles("admin")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  async create(@Body() createRoleDto: any) {
    return await this.rolesService.create(createRoleDto);
  }

  @Get()
  @ApiBearerAuth()
  async findAll(@Query("page") page: number = 1, @Query("limit") limit: number = 20) {
    return await this.rolesService.findAll(page, limit);
  }

  @Get(":id")
  @ApiBearerAuth()
  async findById(@Param("id") id: string) {
    return await this.rolesService.findById(id);
  }

  @Put(":id")
  @Roles("admin")
  @ApiBearerAuth()
  async update(@Param("id") id: string, @Body() updateRoleDto: any) {
    return await this.rolesService.update(id, updateRoleDto);
  }

  @Delete(":id")
  @Roles("admin")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  async delete(@Param("id") id: string) {
    return await this.rolesService.delete(id);
  }
}

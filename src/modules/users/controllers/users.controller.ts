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
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { UsersService } from "../services/users.service";
import { CreateUserDto, UpdateUserDto } from "../dtos/user.dto";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../../common/guards/roles.guard";
import { Roles } from "../../../common/decorators/roles.decorator";

@ApiTags("Users")
@Controller("users")
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  @Roles("admin")
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create new user" })
  async create(@Body() createUserDto: CreateUserDto) {
    return await this.usersService.create(createUserDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get all users" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "status", required: false, type: String })
  async findAll(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 20,
    @Query("search") search?: string,
    @Query("status") status?: string,
  ) {
    return await this.usersService.findAll(page, limit, search, status);
  }

  @Get(":id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get user by ID" })
  async findById(@Param("id") id: string) {
    return await this.usersService.findById(id);
  }

  @Put(":id")
  @Roles("admin")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update user" })
  async update(@Param("id") id: string, @Body() updateUserDto: UpdateUserDto) {
    return await this.usersService.update(id, updateUserDto);
  }

  @Delete(":id")
  @Roles("admin")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete user" })
  async delete(@Param("id") id: string) {
    return await this.usersService.delete(id);
  }

  @Put(":id/status")
  @Roles("admin")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update user status" })
  async updateStatus(@Param("id") id: string, @Body("status") status: string) {
    return await this.usersService.updateStatus(id, status);
  }
}

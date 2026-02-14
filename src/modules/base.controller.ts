import { Body, Param, Query } from "@nestjs/common";

export abstract class BaseController {
  abstract service: any;

  async create(@Body() dto: any) {
    return await this.service.create(dto);
  }

  async findAll(@Query("page") page: number = 1, @Query("limit") limit: number = 20) {
    return await this.service.findAll(page, limit);
  }

  async findById(@Param("id") id: string) {
    return await this.service.findById(id);
  }

  async update(@Param("id") id: string, @Body() dto: any) {
    return await this.service.update(id, dto);
  }

  async delete(@Param("id") id: string) {
    return await this.service.delete(id);
  }
}

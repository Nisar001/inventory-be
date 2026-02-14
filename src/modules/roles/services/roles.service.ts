import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Role, RoleDocument } from "../schemas/role.schema";
import { LoggerService } from "../../../common/logger/logger.service";
import { PaginationHelper } from "../../../common/helpers";

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
    private logger: LoggerService,
  ) {}

  async create(createRoleDto: any): Promise<any> {
    try {
      const existingRole = await this.roleModel.findOne({
        name: createRoleDto.name,
      });
      if (existingRole) {
        throw new ConflictException("Role with this name already exists");
      }

      const role = await this.roleModel.create(createRoleDto);
      this.logger.log(`Role created: ${role.name}`, "RolesService");
      return role;
    } catch (error) {
      this.logger.logError(error, "RolesService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);
      const total = await this.roleModel.countDocuments({ isActive: true });
      const roles = await this.roleModel
        .find({ isActive: true })
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(roles, total, page, take);
    } catch (error) {
      this.logger.logError(error, "RolesService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException("Invalid role ID");
      }

      const role = await this.roleModel.findOne({ _id: id, isActive: true });
      if (!role) {
        throw new NotFoundException("Role not found");
      }

      return role;
    } catch (error) {
      this.logger.logError(error, "RolesService.findById", { id });
      throw error;
    }
  }

  async update(id: string, updateRoleDto: any): Promise<any> {
    try {
      const role = await this.roleModel.findByIdAndUpdate(id, updateRoleDto, {
        new: true,
        runValidators: true,
      });

      if (!role) {
        throw new NotFoundException("Role not found");
      }

      this.logger.log(`Role updated: ${role.name}`, "RolesService");
      return role;
    } catch (error) {
      this.logger.logError(error, "RolesService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      const role = await this.roleModel.findByIdAndUpdate(id, { isActive: false }, { new: true });

      if (!role) {
        throw new NotFoundException("Role not found");
      }

      this.logger.log(`Role deleted: ${role.name}`, "RolesService");
      return { message: "Role deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "RolesService.delete", { id });
      throw error;
    }
  }
}

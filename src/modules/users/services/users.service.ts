import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { User, UserDocument } from "../schemas/user.schema";
import { CreateUserDto, UpdateUserDto } from "../dtos/user.dto";
import { LoggerService } from "../../../common/logger/logger.service";
import { PasswordHelper, PaginationHelper } from "../../../common/helpers";
import { ConfigService } from "@nestjs/config";
import { ACCOUNT_STATUS } from "../../../common/constants/app.constants";

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private logger: LoggerService,
    private configService: ConfigService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<any> {
    try {
      const existingUser = await this.userModel.findOne({
        email: createUserDto.email,
      });
      if (existingUser) {
        throw new ConflictException("User with this email already exists");
      }

      const hashedPassword = await PasswordHelper.hash(createUserDto.password, this.configService);

      const user = await this.userModel.create({
        ...createUserDto,
        password: hashedPassword,
        status: ACCOUNT_STATUS.ACTIVE,
      });

      const userObj = user.toObject();
      delete userObj.password;

      this.logger.log(`User created: ${user.email}`, "UsersService");
      return userObj;
    } catch (error) {
      this.logger.logError(error, "UsersService.create");
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 20, search?: string, status?: string) {
    try {
      const { skip, take } = PaginationHelper.calculatePagination(page, limit);

      const query: any = { isDeleted: false };

      if (search) {
        query.$or = [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ];
      }

      if (status) {
        query.status = status;
      }

      const total = await this.userModel.countDocuments(query);
      const users = await this.userModel
        .find(query)
        .populate("role")
        .select("-password -refreshToken")
        .skip(skip)
        .limit(take)
        .sort({ createdAt: -1 })
        .exec();

      return PaginationHelper.buildPaginationResponse(users, total, page, take);
    } catch (error) {
      this.logger.logError(error, "UsersService.findAll");
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException("Invalid user ID");
      }

      const user = await this.userModel
        .findOne({ _id: id, isDeleted: false })
        .populate("role")
        .select("-password -refreshToken")
        .exec();

      if (!user) {
        throw new NotFoundException("User not found");
      }

      return user;
    } catch (error) {
      this.logger.logError(error, "UsersService.findById", { id });
      throw error;
    }
  }

  async findByEmail(email: string): Promise<UserDocument> {
    try {
      const user = await this.userModel
        .findOne({ email, isDeleted: false })
        .populate("role")
        .exec();

      if (!user) {
        throw new NotFoundException("User not found");
      }

      return user;
    } catch (error) {
      this.logger.logError(error, "UsersService.findByEmail", { email });
      throw error;
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException("Invalid user ID");
      }

      const user = await this.userModel.findOne({ _id: id, isDeleted: false });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      const updatedUser = await this.userModel
        .findByIdAndUpdate(id, { $set: updateUserDto }, { new: true, runValidators: true })
        .populate("role")
        .select("-password -refreshToken")
        .exec();

      this.logger.log(`User updated: ${updatedUser.email}`, "UsersService");
      return updatedUser;
    } catch (error) {
      this.logger.logError(error, "UsersService.update", { id });
      throw error;
    }
  }

  async delete(id: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException("Invalid user ID");
      }

      const user = await this.userModel.findOne({ _id: id, isDeleted: false });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      user.isDeleted = true;
      user.deletedAt = new Date();
      await user.save();

      this.logger.log(`User deleted: ${user.email}`, "UsersService");
      return { message: "User deleted successfully" };
    } catch (error) {
      this.logger.logError(error, "UsersService.delete", { id });
      throw error;
    }
  }

  async updateStatus(id: string, status: string): Promise<any> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException("Invalid user ID");
      }

      if (!Object.values(ACCOUNT_STATUS).includes(status)) {
        throw new BadRequestException("Invalid status");
      }

      const user = await this.userModel
        .findByIdAndUpdate(id, { $set: { status } }, { new: true })
        .select("-password -refreshToken")
        .exec();

      if (!user) {
        throw new NotFoundException("User not found");
      }

      this.logger.log(`User status updated: ${user.email} -> ${status}`, "UsersService");
      return user;
    } catch (error) {
      this.logger.logError(error, "UsersService.updateStatus", { id, status });
      throw error;
    }
  }
}

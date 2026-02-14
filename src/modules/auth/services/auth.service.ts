import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ConfigService } from "@nestjs/config";
import { PasswordHelper } from "../../../common/helpers";
import { LoggerService } from "../../../common/logger/logger.service";
import { User, UserDocument } from "../../users/schemas/user.schema";
import { LoginDto, RegisterDto, RefreshTokenDto, ChangePasswordDto } from "../dtos/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private logger: LoggerService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      // Check if user already exists
      const existingUser = await this.userModel.findOne({
        email: registerDto.email,
      });
      if (existingUser) {
        throw new BadRequestException("User with this email already exists");
      }

      // Validate password confirmation
      if (registerDto.password !== registerDto.confirmPassword) {
        throw new BadRequestException("Passwords do not match");
      }

      // Validate password strength
      const passwordStrength = PasswordHelper.validatePasswordStrength(registerDto.password);
      if (!passwordStrength.isStrong) {
        throw new BadRequestException(passwordStrength.issues);
      }

      // Hash password
      const hashedPassword = await PasswordHelper.hash(registerDto.password, this.configService);

      // Create user (role assignment happens separately by admin)
      const user = await this.userModel.create({
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        email: registerDto.email,
        password: hashedPassword,
        phone: registerDto.phone,
      });

      // Remove password from response
      const userObj = user.toObject();
      delete userObj.password;

      this.logger.log(`User registered: ${user.email}`, "AuthService");

      return {
        user: userObj,
        message: "Registration successful. Please wait for admin approval.",
      };
    } catch (error) {
      this.logger.logError(error, "AuthService.register", {
        email: registerDto.email,
      });
      throw error;
    }
  }

  async login(loginDto: LoginDto) {
    try {
      // Find user by email
      const user = await this.userModel.findOne({ email: loginDto.email }).populate("role").exec();

      if (!user) {
        throw new UnauthorizedException("Invalid email or password");
      }

      // Verify password
      const isPasswordValid = await PasswordHelper.compare(loginDto.password, user.password);
      if (!isPasswordValid) {
        // Increment failed login attempts
        user.loginAttempts = (user.loginAttempts || 0) + 1;
        if (user.loginAttempts >= 5) {
          user.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // Lock for 30 minutes
          this.logger.warn(`User account locked: ${user.email}`, "AuthService");
        }
        await user.save();
        throw new UnauthorizedException("Invalid email or password");
      }

      // Check if account is locked
      if (user.lockedUntil && user.lockedUntil > new Date()) {
        throw new UnauthorizedException("Account is locked. Try again later.");
      }

      // Reset login attempts and locked state
      user.loginAttempts = 0;
      user.lockedUntil = null;
      user.lastLoginAt = new Date();
      await user.save();

      // Generate tokens
      const tokens = await this.generateTokens(user);

      // Store refresh token
      user.refreshToken = tokens.refreshToken;
      await user.save();

      this.logger.log(`User logged in: ${user.email}`, "AuthService");

      // Remove sensitive data from response
      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.refreshToken;

      return {
        user: userObj,
        ...tokens,
      };
    } catch (error) {
      this.logger.logError(error, "AuthService.login", {
        email: loginDto.email,
      });
      throw error;
    }
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const payload = await this.jwtService.verifyAsync(refreshTokenDto.refreshToken, {
        secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
      });

      const user = await this.userModel.findById(payload.sub).populate("role").exec();

      if (!user || user.refreshToken !== refreshTokenDto.refreshToken) {
        throw new UnauthorizedException("Invalid refresh token");
      }

      const tokens = await this.generateTokens(user);
      user.refreshToken = tokens.refreshToken;
      await user.save();

      return tokens;
    } catch (error) {
      this.logger.logError(error, "AuthService.refreshToken");
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  async logout(userId: string) {
    try {
      await this.userModel.findByIdAndUpdate(userId, { refreshToken: null });
      this.logger.log(`User logged out: ${userId}`, "AuthService");
      return { message: "Logged out successfully" };
    } catch (error) {
      this.logger.logError(error, "AuthService.logout", { userId });
      throw error;
    }
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    try {
      const user = await this.userModel.findById(userId);

      if (!user) {
        throw new NotFoundException("User not found");
      }

      // Verify old password
      const isPasswordValid = await PasswordHelper.compare(
        changePasswordDto.oldPassword,
        user.password,
      );

      if (!isPasswordValid) {
        throw new BadRequestException("Old password is incorrect");
      }

      // Validate password confirmation
      if (changePasswordDto.newPassword !== changePasswordDto.confirmPassword) {
        throw new BadRequestException("Passwords do not match");
      }

      // Hash new password
      const hashedPassword = await PasswordHelper.hash(
        changePasswordDto.newPassword,
        this.configService,
      );

      user.password = hashedPassword;
      await user.save();

      this.logger.log(`User changed password: ${user.email}`, "AuthService");

      return { message: "Password changed successfully" };
    } catch (error) {
      this.logger.logError(error, "AuthService.changePassword", { userId });
      throw error;
    }
  }

  private async generateTokens(user: UserDocument) {
    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    const accessToken = await this.jwtService.signAsync(
      { ...payload, sub: payload.sub.toString() },
      {
        expiresIn: this.configService.get<string>("JWT_EXPIRATION") || "1h",
      } as any,
    );

    const refreshToken = await this.jwtService.signAsync(
      { ...payload, sub: payload.sub.toString() },
      {
        secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
        expiresIn: this.configService.get<string>("JWT_REFRESH_EXPIRATION") || "7d",
      } as any,
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get<string>("JWT_EXPIRATION"),
    };
  }

  async validateJwt(token: string): Promise<any> {
    try {
      return await this.jwtService.verifyAsync(token);
    } catch (error) {
      throw new UnauthorizedException("Invalid token");
    }
  }
}

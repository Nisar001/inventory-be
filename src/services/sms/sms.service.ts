import { Injectable, Logger, BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { CacheService } from "../cache/cache.service";

export interface SmsOptions {
  to: string | string[];
  message: string;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly smsProvider: string;
  private provider: any;

  constructor(
    private configService: ConfigService,
    private cacheService: CacheService,
  ) {
    this.smsProvider = this.configService.get<string>("SMS_PROVIDER", "mock");
    this.initializeProvider();
  }

  private initializeProvider(): void {
    if (this.smsProvider === "twilio") {
      // Initialize Twilio (dynamic require for optional dependency)
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const twilio = require("twilio");
      this.provider = twilio(
        this.configService.get<string>("TWILIO_ACCOUNT_SID"),
        this.configService.get<string>("TWILIO_AUTH_TOKEN"),
      );
    }
    // Add more providers as needed (AWS SNS, MSG91, etc.)
  }

  async sendSMS(options: SmsOptions): Promise<boolean> {
    try {
      const phoneNumbers = Array.isArray(options.to) ? options.to : [options.to];

      if (this.smsProvider === "twilio") {
        const fromNumber = this.configService.get<string>("TWILIO_PHONE_NUMBER");
        for (const toNumber of phoneNumbers) {
          await this.provider.messages.create({
            body: options.message,
            from: fromNumber,
            to: toNumber,
          });
        }
      } else if (this.smsProvider === "mock") {
        // Mock implementation for development
        this.logger.log(`[MOCK SMS] To: ${phoneNumbers.join(", ")} - Message: ${options.message}`);
      }

      this.logger.log(`SMS sent successfully to ${phoneNumbers.join(", ")}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send SMS: ${error.message}`, error.stack);
      return false;
    }
  }

  /**
   * Generate OTP
   */
  async generateOTP(phoneNumber: string, length = 6): Promise<string> {
    try {
      const otp = Math.floor(
        Math.pow(10, length - 1) + Math.random() * 9 * Math.pow(10, length - 1),
      )
        .toString()
        .slice(0, length);

      // Cache OTP for 5 minutes (300 seconds)
      const otpKey = `otp:${phoneNumber}`;
      const attemptKey = `otp:attempts:${phoneNumber}`;

      // Check rate limiting - max 3 OTPs per hour
      const attempts = await this.cacheService.get<number>(attemptKey);
      if (attempts !== undefined && attempts >= 3) {
        throw new BadRequestException("Too many OTP requests. Try again later.");
      }

      await this.cacheService.set(otpKey, otp, 300); // 5 minutes
      await this.cacheService.increment(attemptKey, 1);
      await this.cacheService.expire(attemptKey, 3600); // 1 hour

      this.logger.log(`OTP generated for ${phoneNumber}`);
      return otp;
    } catch (error) {
      this.logger.error(`Failed to generate OTP: ${error.message}`);
      throw error;
    }
  }

  /**
   * Verify OTP
   */
  async verifyOTP(phoneNumber: string, otp: string): Promise<boolean> {
    try {
      const otpKey = `otp:${phoneNumber}`;
      const cachedOTP = await this.cacheService.get<string>(otpKey);

      if (!cachedOTP) {
        throw new BadRequestException("OTP expired. Please request a new OTP.");
      }

      if (cachedOTP !== otp) {
        throw new BadRequestException("Invalid OTP. Please try again.");
      }

      // Delete OTP after successful verification
      await this.cacheService.delete(otpKey);
      this.logger.log(`OTP verified successfully for ${phoneNumber}`);
      return true;
    } catch (error) {
      this.logger.error(`OTP verification failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send OTP via SMS
   */
  async sendOTPSMS(phoneNumber: string): Promise<boolean> {
    try {
      const otp = await this.generateOTP(phoneNumber);
      const message = `Your OTP for Inventory System is ${otp}. Valid for 5 minutes. Do not share.`;

      return this.sendSMS({
        to: phoneNumber,
        message,
      });
    } catch (error) {
      this.logger.error(`Failed to send OTP SMS: ${error.message}`);
      return false;
    }
  }

  /**
   * Resend OTP (with cooldown to prevent abuse)
   */
  async resendOTP(phoneNumber: string): Promise<boolean> {
    try {
      const cooldownKey = `otp:resend:${phoneNumber}`;
      const lastResend = await this.cacheService.get<number>(cooldownKey);

      if (lastResend) {
        throw new BadRequestException("Please wait 60 seconds before resending OTP.");
      }

      // Set 60 second cooldown
      await this.cacheService.set(cooldownKey, Date.now(), 60);

      return this.sendOTPSMS(phoneNumber);
    } catch (error) {
      this.logger.error(`Failed to resend OTP: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send promotional SMS
   */
  async sendPromotionalSMS(options: SmsOptions): Promise<boolean> {
    try {
      // Add promotional footer if required by provider
      const message = `${options.message}\n\nReply STOP to unsubscribe.`;
      return this.sendSMS({
        ...options,
        message,
      });
    } catch (error) {
      this.logger.error(`Failed to send promotional SMS: ${error.message}`);
      return false;
    }
  }
}

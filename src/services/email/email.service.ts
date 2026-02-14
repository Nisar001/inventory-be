import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import sgMail from "@sendgrid/mail";
import { Logger } from "@nestjs/common";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    path?: string;
    content?: Buffer;
    encoding?: string;
  }>;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);
  private readonly fromEmail: string;
  private readonly fromName: string;

  constructor(private configService: ConfigService) {
    this.fromEmail = this.configService.get<string>("EMAIL_FROM", "noreply@inventory.com");
    this.fromName = this.configService.get<string>("EMAIL_FROM_NAME", "Inventory System");
    this.initializeTransporter();
  }

  private initializeTransporter(): void {
    const emailProvider = this.configService.get<string>("EMAIL_PROVIDER", "smtp");

    if (emailProvider === "sendgrid") {
      const sendgridApiKey = this.configService.get<string>("SENDGRID_API_KEY");
      if (!sendgridApiKey) {
        this.logger.error("SENDGRID_API_KEY not configured");
        throw new Error("SENDGRID_API_KEY environment variable is required");
      }
      sgMail.setApiKey(sendgridApiKey);
    } else {
      // Use SMTP (Nodemailer)
      this.transporter = nodemailer.createTransport({
        host: this.configService.get<string>("SMTP_HOST"),
        port: this.configService.get<number>("SMTP_PORT", 587),
        secure: this.configService.get<boolean>("SMTP_SECURE", false),
        auth: {
          user: this.configService.get<string>("SMTP_USER"),
          pass: this.configService.get<string>("SMTP_PASSWORD"),
        },
      });
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const emailProvider = this.configService.get<string>("EMAIL_PROVIDER", "smtp");

      if (emailProvider === "sendgrid") {
        const msg = {
          from: `${this.fromName} <${this.fromEmail}>`,
          to: Array.isArray(options.to) ? options.to : options.to,
          subject: options.subject,
          html: options.html,
          cc: options.cc,
          bcc: options.bcc,
          replyTo: options.replyTo,
        };

        await sgMail.send(msg as any);
        this.logger.log(`Email sent via SendGrid to ${options.to}`);
      } else {
        const mailOptions = {
          from: `${this.fromName} <${this.fromEmail}>`,
          to: Array.isArray(options.to) ? options.to.join(",") : options.to,
          subject: options.subject,
          html: options.html,
          cc: options.cc,
          bcc: options.bcc,
          replyTo: options.replyTo,
          attachments: options.attachments || [],
        };

        const result = await this.transporter.sendMail(mailOptions);
        this.logger.log(
          `Email sent via SMTP to ${options.to}: ${result.messageId || "No message ID"}`,
        );
      }
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}: ${error.message}`, error.stack);
      return false;
    }
  }

  async verifyConnection(): Promise<boolean> {
    try {
      const emailProvider = this.configService.get<string>("EMAIL_PROVIDER", "smtp");

      if (emailProvider === "sendgrid") {
        // SendGrid doesn't have a verify method, just check if API key is set
        const sendgridApiKey = this.configService.get<string>("SENDGRID_API_KEY");
        if (!sendgridApiKey) {
          this.logger.error("SendGrid API key not configured");
          return false;
        }
        this.logger.log("SendGrid configuration verified");
      } else {
        await this.transporter.verify();
        this.logger.log("SMTP connection verified");
      }
      return true;
    } catch (error) {
      this.logger.error(`Email service connection verification failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Send email with template (basic implementation - extend with template engine)
   */
  async sendTemplateEmail(
    to: string | string[],
    templateName: string,
    subject: string,
    _data: Record<string, any>,
  ): Promise<boolean> {
    try {
      // This is a placeholder - implement with your template engine (Handlebars, EJS, etc.)
      const html = `<p>Template: ${templateName}</p>`;
      return this.sendEmail({
        to,
        subject,
        html,
      });
    } catch (error) {
      this.logger.error(`Failed to send template email: ${error.message}`);
      return false;
    }
  }
}

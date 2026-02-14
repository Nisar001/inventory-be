import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { promises as fs } from "fs";
import * as path from "path";
import * as sharp from "sharp";

export interface UploadOptions {
  filename: string;
  buffer: Buffer;
  directory?: string;
  contentType?: string;
}

export interface StorageResponse {
  url: string;
  path: string;
  filename: string;
  size: number;
  contentType: string;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly storageType: string;
  private readonly uploadDir: string;
  private s3Client: any;

  constructor(private configService: ConfigService) {
    this.storageType = this.configService.get<string>("STORAGE_TYPE", "local");
    this.uploadDir = this.configService.get<string>("UPLOAD_DIR", "./uploads");

    if (this.storageType === "s3") {
      this.initializeS3();
    }

    this.ensureUploadDirectory();
  }

  private async ensureUploadDirectory(): Promise<void> {
    if (this.storageType === "local") {
      try {
        await fs.mkdir(this.uploadDir, { recursive: true });
      } catch (error) {
        this.logger.error(`Failed to create upload directory: ${error.message}`);
      }
    }
  }

  private initializeS3(): void {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const AWS = require("aws-sdk");
      this.s3Client = new AWS.S3({
        accessKeyId: this.configService.get<string>("AWS_ACCESS_KEY_ID"),
        secretAccessKey: this.configService.get<string>("AWS_SECRET_ACCESS_KEY"),
        region: this.configService.get<string>("AWS_REGION"),
      });
    } catch (error) {
      this.logger.error(`Failed to initialize S3: ${error.message}`);
    }
  }

  /**
   * Upload file to storage
   */
  async uploadFile(options: UploadOptions): Promise<StorageResponse> {
    try {
      if (this.storageType === "local") {
        return this.uploadToLocal(options);
      } else if (this.storageType === "s3") {
        return this.uploadToS3(options);
      }
      throw new Error(`Unsupported storage type: ${this.storageType}`);
    } catch (error) {
      this.logger.error(`Upload failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Upload to local storage
   */
  private async uploadToLocal(options: UploadOptions): Promise<StorageResponse> {
    try {
      const directory = options.directory || "";
      const uploadPath = path.join(this.uploadDir, directory);

      await fs.mkdir(uploadPath, { recursive: true });

      const filePath = path.join(uploadPath, options.filename);
      await fs.writeFile(filePath, options.buffer);

      const url = `/uploads/${directory}${options.filename}`.replace(/\\/g, "/");

      this.logger.log(`File uploaded locally: ${filePath}`);

      return {
        url,
        path: filePath,
        filename: options.filename,
        size: options.buffer.length,
        contentType: options.contentType || "application/octet-stream",
      };
    } catch (error) {
      this.logger.error(`Local upload failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Upload to S3
   */
  private async uploadToS3(options: UploadOptions): Promise<StorageResponse> {
    try {
      const directory = options.directory || "";
      const key = `${directory}${options.filename}`;
      const bucket = this.configService.get<string>("AWS_S3_BUCKET");
      const region = this.configService.get<string>("AWS_REGION");

      const params = {
        Bucket: bucket,
        Key: key,
        Body: options.buffer,
        ContentType: options.contentType || "application/octet-stream",
        ACL: "public-read",
      };

      await this.s3Client.upload(params).promise();
      const url = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

      this.logger.log(`File uploaded to S3: ${url}`);

      return {
        url,
        path: key,
        filename: options.filename,
        size: options.buffer.length,
        contentType: options.contentType || "application/octet-stream",
      };
    } catch (error) {
      this.logger.error(`S3 upload failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete file from storage
   */
  async deleteFile(filePath: string): Promise<boolean> {
    try {
      if (this.storageType === "local") {
        const fullPath = path.join(this.uploadDir, filePath);
        await fs.unlink(fullPath);
        this.logger.log(`File deleted locally: ${fullPath}`);
        return true;
      } else if (this.storageType === "s3") {
        const bucket = this.configService.get<string>("AWS_S3_BUCKET");
        await this.s3Client
          .deleteObject({
            Bucket: bucket,
            Key: filePath,
          })
          .promise();
        this.logger.log(`File deleted from S3: ${filePath}`);
        return true;
      }
      return false;
    } catch (error) {
      this.logger.error(`File deletion failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Process image (resize, optimize)
   */
  async processImage(
    buffer: Buffer,
    options: {
      width?: number;
      height?: number;
      quality?: number;
      format?: "jpeg" | "png" | "webp";
    } = {},
  ): Promise<Buffer> {
    try {
      let pipeline = sharp(buffer);

      if (options.width || options.height) {
        pipeline = pipeline.resize(options.width, options.height, {
          fit: "inside",
          withoutEnlargement: true,
        });
      }

      const format = options.format || "jpeg";
      if (format === "jpeg") {
        pipeline = pipeline.jpeg({ quality: options.quality || 80 });
      } else if (format === "png") {
        pipeline = pipeline.png({ quality: options.quality || 80 });
      } else if (format === "webp") {
        pipeline = pipeline.webp({ quality: options.quality || 80 });
      }

      return pipeline.toBuffer();
    } catch (error) {
      this.logger.error(`Image processing failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get file URL
   */
  getFileUrl(filePath: string): string {
    if (this.storageType === "s3") {
      const bucket = this.configService.get<string>("AWS_S3_BUCKET");
      const region = this.configService.get<string>("AWS_REGION");
      return `https://${bucket}.s3.${region}.amazonaws.com/${filePath}`;
    } else {
      return `/uploads/${filePath}`.replace(/\\/g, "/");
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(filePath: string): Promise<boolean> {
    try {
      if (this.storageType === "local") {
        const fullPath = path.join(this.uploadDir, filePath);
        await fs.access(fullPath);
        return true;
      } else if (this.storageType === "s3") {
        const bucket = this.configService.get<string>("AWS_S3_BUCKET");
        await this.s3Client
          .headObject({
            Bucket: bucket,
            Key: filePath,
          })
          .promise();
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }
}

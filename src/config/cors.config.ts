import { ConfigService } from "@nestjs/config";

export const createCorsConfig = (configService: ConfigService) => {
  const corsOrigin = configService.get<string>("CORS_ORIGIN", "http://localhost:3000");
  return {
    origin: corsOrigin.split(",").map((origin) => origin.trim()),
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  };
};

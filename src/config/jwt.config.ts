import { ConfigService } from "@nestjs/config";

export const createJwtConfig = (configService: ConfigService) => ({
  secret: configService.get<string>("JWT_SECRET"),
  signOptions: {
    expiresIn: configService.get<string>("JWT_EXPIRATION"),
    algorithm: "HS256" as const,
  },
});

export const createJwtRefreshConfig = (configService: ConfigService) => ({
  secret: configService.get<string>("JWT_REFRESH_SECRET"),
  signOptions: {
    expiresIn: configService.get<string>("JWT_REFRESH_EXPIRATION"),
    algorithm: "HS256",
  },
});

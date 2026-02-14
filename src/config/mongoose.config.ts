import { ConfigService } from "@nestjs/config";

export const createMongooseConfig = (configService: ConfigService) => ({
  uri: configService.get<string>("DATABASE_URL"),
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

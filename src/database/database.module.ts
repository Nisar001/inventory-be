import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { ConfigService } from "@nestjs/config";
import { createMongooseConfig } from "../config/mongoose.config";

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: (configService: ConfigService) => createMongooseConfig(configService),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}

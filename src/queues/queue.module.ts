import { Module } from "@nestjs/common";
import { BullModule as NestBullModule } from "@nestjs/bull";
import { ConfigModule, ConfigService } from "@nestjs/config";

@Module({
  imports: [
    NestBullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>("REDIS_HOST", "localhost"),
          port: configService.get<number>("REDIS_PORT", 6379),
          password: configService.get<string>("REDIS_PASSWORD"),
          db: configService.get<number>("REDIS_DB", 0),
        },
        settings: {
          stalledInterval: 5000, // Check for stalled jobs
          maxStalledCount: 2,
          lockDuration: 30000,
          lockRenewTime: 15000,
          retryProcessDelay: 1000,
        },
      }),
    }),
  ],
})
export class QueueModule {}

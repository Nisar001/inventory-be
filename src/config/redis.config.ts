import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis, { RedisOptions } from "ioredis";

@Injectable()
export class RedisConfigService {
  private redisInstance: Redis;

  constructor(private configService: ConfigService) {}

  getRedisConfig(): RedisOptions {
    return {
      host: this.configService.get<string>("REDIS_HOST", "localhost"),
      port: this.configService.get<number>("REDIS_PORT", 6379),
      password: this.configService.get<string>("REDIS_PASSWORD"),
      db: this.configService.get<number>("REDIS_DB", 0),
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      reconnectOnError: (err) => {
        const targetError = "READONLY";
        if (err.message.includes(targetError)) {
          return true;
        }
        return false;
      },
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      enableOfflineQueue: false,
    };
  }

  getRedisInstance(): Redis {
    if (!this.redisInstance) {
      this.redisInstance = new Redis(this.getRedisConfig());
    }
    return this.redisInstance;
  }

  async ping(): Promise<string> {
    const redis = this.getRedisInstance();
    return redis.ping();
  }

  async disconnect(): Promise<void> {
    if (this.redisInstance) {
      await this.redisInstance.quit();
    }
  }
}

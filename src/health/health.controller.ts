import { Controller, Get, Optional } from "@nestjs/common";
import {
  HealthCheck,
  HealthCheckService,
  MongooseHealthIndicator,
  MemoryHealthIndicator,
} from "@nestjs/terminus";
import { Public } from "../common/decorators/public.decorator";
import { CacheService } from "../services/cache/cache.service";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: MongooseHealthIndicator,
    private memory: MemoryHealthIndicator,
    @Optional() private readonly cacheService: CacheService,
  ) {}

  @Get()
  @Public()
  @HealthCheck()
  @ApiOperation({ summary: "Full health check" })
  @ApiResponse({ status: 200, description: "Application is healthy" })
  @ApiResponse({ status: 503, description: "Application is unhealthy" })
  async check() {
    return this.health.check([
      () => this.db.pingCheck("database"),
      () => this.memory.checkHeap("memory_heap", 300 * 1024 * 1024), // 300MB
      () => this.checkRedis(),
    ]);
  }

  @Get("live")
  @Public()
  @ApiOperation({ summary: "Liveness probe" })
  async liveness() {
    return { status: "UP", timestamp: new Date().toISOString() };
  }

  @Get("ready")
  @Public()
  @HealthCheck()
  @ApiOperation({ summary: "Readiness probe" })
  async readiness() {
    return this.health.check([() => this.db.pingCheck("database")]);
  }

  /**
   * Check Redis health
   */
  private async checkRedis() {
    try {
      if (this.cacheService) {
        await this.cacheService.get("health-ping");
      }
      return Promise.resolve({
        redis: {
          status: "up",
        },
      } as any);
    } catch (error) {
      return Promise.resolve({
        redis: {
          status: "down",
          message: error.message,
        },
      } as any);
    }
  }
}

import { Module } from "@nestjs/common";
import { TerminusModule } from "@nestjs/terminus";
import { HealthController } from "./health.controller";
import { CacheModuleConfig } from "../services/cache/cache.module";

@Module({
  imports: [TerminusModule, CacheModuleConfig],
  controllers: [HealthController],
})
export class HealthModule {}

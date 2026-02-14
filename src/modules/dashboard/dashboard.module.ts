import { Module } from "@nestjs/common";
import { LoggerService } from "../../common/logger/logger.service";
import { DashboardService } from "./services/dashboard.service";
import { DashboardController } from "./controllers/dashboard.controller";

@Module({
  providers: [DashboardService, LoggerService],
  controllers: [DashboardController],
  exports: [DashboardService],
})
export class DashboardModule {}

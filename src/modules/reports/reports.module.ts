import { Module } from "@nestjs/common";
import { LoggerService } from "../../common/logger/logger.service";
import { ReportsService } from "./services/reports.service";
import { ReportsController } from "./controllers/reports.controller";

@Module({
  providers: [ReportsService, LoggerService],
  controllers: [ReportsController],
  exports: [ReportsService],
})
export class ReportsModule {}

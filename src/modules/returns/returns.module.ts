import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Return, ReturnSchema } from "./schemas/return.schema";
import { ReturnsService } from "./services/returns.service";
import { ReturnsController } from "./controllers/returns.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Return.name, schema: ReturnSchema }])],
  providers: [ReturnsService, LoggerService],
  controllers: [ReturnsController],
  exports: [ReturnsService],
})
export class ReturnsModule {}

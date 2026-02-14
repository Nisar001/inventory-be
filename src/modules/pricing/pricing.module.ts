import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Pricing, PricingSchema } from "./schemas/pricing.schema";
import { LoggerService } from "../../common/logger/logger.service";
import { PricingService } from "./services/pricing.service";
import { PricingController } from "./controllers/pricing.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Pricing.name, schema: PricingSchema }])],
  providers: [PricingService, LoggerService],
  controllers: [PricingController],
  exports: [PricingService],
})
export class PricingModule {}

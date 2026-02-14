import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Discount, DiscountSchema } from "./schemas/discount.schema";
import { LoggerService } from "../../common/logger/logger.service";
import { DiscountsService } from "./services/discounts.service";
import { DiscountsController } from "./controllers/discounts.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Discount.name, schema: DiscountSchema }])],
  providers: [DiscountsService, LoggerService],
  controllers: [DiscountsController],
  exports: [DiscountsService],
})
export class DiscountsModule {}

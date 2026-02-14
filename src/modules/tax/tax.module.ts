import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Tax, TaxSchema } from "./schemas/tax.schema";
import { LoggerService } from "../../common/logger/logger.service";
import { TaxService } from "./services/tax.service";
import { TaxController } from "./controllers/tax.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Tax.name, schema: TaxSchema }])],
  providers: [TaxService, LoggerService],
  controllers: [TaxController],
  exports: [TaxService],
})
export class TaxModule {}

import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Payment, PaymentSchema } from "./schemas/payment.schema";
import { LoggerService } from "../../common/logger/logger.service";
import { PaymentsService } from "./services/payments.service";
import { PaymentsController } from "./controllers/payments.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Payment.name, schema: PaymentSchema }])],
  providers: [PaymentsService, LoggerService],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}

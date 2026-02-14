import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Customer, CustomerSchema } from "./schemas/customer.schema";
import { CustomersService } from "./services/customers.service";
import { CustomersController } from "./controllers/customers.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Customer.name, schema: CustomerSchema }])],
  providers: [CustomersService, LoggerService],
  controllers: [CustomersController],
  exports: [CustomersService],
})
export class CustomersModule {}

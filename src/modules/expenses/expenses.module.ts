import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Expense, ExpenseSchema } from "./schemas/expense.schema";
import { LoggerService } from "../../common/logger/logger.service";
import { ExpensesService } from "./services/expenses.service";
import { ExpensesController } from "./controllers/expenses.controller";

@Module({
  imports: [MongooseModule.forFeature([{ name: Expense.name, schema: ExpenseSchema }])],
  providers: [ExpensesService, LoggerService],
  controllers: [ExpensesController],
  exports: [ExpensesService],
})
export class ExpensesModule {}

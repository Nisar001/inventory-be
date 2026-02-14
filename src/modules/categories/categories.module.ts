import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Category, CategorySchema } from "./schemas/category.schema";
import { CategoriesService } from "./services/categories.service";
import { CategoriesController } from "./controllers/categories.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }])],
  providers: [CategoriesService, LoggerService],
  controllers: [CategoriesController],
  exports: [CategoriesService],
})
export class CategoriesModule {}

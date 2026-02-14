import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Product, ProductSchema } from "./schemas/product.schema";
import { ProductsService } from "./services/products.service";
import { ProductsController } from "./controllers/products.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }])],
  providers: [ProductsService, LoggerService],
  controllers: [ProductsController],
  exports: [ProductsService],
})
export class ProductsModule {}

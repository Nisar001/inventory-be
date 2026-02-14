import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Role, RoleSchema } from "./schemas/role.schema";
import { RolesService } from "./services/roles.service";
import { RolesController } from "./controllers/roles.controller";
import { LoggerService } from "../../common/logger/logger.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Role.name, schema: RoleSchema }])],
  providers: [RolesService, LoggerService],
  controllers: [RolesController],
  exports: [RolesService],
})
export class RolesModule {}

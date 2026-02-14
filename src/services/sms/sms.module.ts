import { Module } from "@nestjs/common";
import { SmsService } from "./sms.service";
import { CacheModuleConfig } from "../cache/cache.module";

@Module({
  imports: [CacheModuleConfig],
  providers: [SmsService],
  exports: [SmsService],
})
export class SmsModule {}

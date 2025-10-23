import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { TelegrafModule } from "nestjs-telegraf";
import { ConfigService } from "@nestjs/config";
import { Bot } from "./models/bot.model";
import { BotService } from "./bot.service";
import { BotUpdate } from "./bot.update";
import { SmsModule } from "../sms/sms.module";

@Module({
  imports: [
    TelegrafModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        token: config.get<string>("BOT_TOKEN")!,
      }),
    }),
    SequelizeModule.forFeature([Bot]),
    SmsModule,
  ],
  providers: [BotService, BotUpdate],
})
export class BotModule {}

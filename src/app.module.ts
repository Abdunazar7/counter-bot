import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";
import { BotModule } from "./bot/bot.module";
import { SmsModule } from "./sms/sms.module";

@Module({
  imports: [
    // ✅ 1. .env faylni birinchi yuklaymiz
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),

    // ✅ 2. Keyin Sequelize
    SequelizeModule.forRoot({
      dialect: "postgres",
      host: process.env.PG_HOST,
      port: Number(process.env.PG_PORT),
      username: process.env.PG_USER,
      password: process.env.PG_PASSWORD,
      database: process.env.PG_DATABASE,
      autoLoadModels: true,
      synchronize: true,
      logging: false,
    }),

    // ✅ 3. Endi Bot va SMS modullar
    BotModule,
    SmsModule,
  ],
})
export class AppModule {}

import { Ctx, Hears, On, Start, Update } from "nestjs-telegraf";
import { Context } from "telegraf";
import { Message } from "telegraf/types";
import { BotService } from "./bot.service";

@Update()
export class BotUpdate {
  constructor(private readonly botService: BotService) {}

  @Start()
  async onStart(@Ctx() ctx: Context) {
    await this.botService.start(ctx);
  }

  // 📱 Telefon raqamini yuborish (foydalanuvchi contact yuboradi)
  @On("contact")
  async onContact(@Ctx() ctx: Context) {
    const message = ctx.message as Message.ContactMessage;
    const phone = message.contact.phone_number;
    await this.botService.handleContact(ctx, phone);
  }

  // 🔢 OTP kodi (4 xonali)
  // @Hears(/^\d{4}$/)
  @Hears("Bu Eskiz dan test")
  async onOtp(@Ctx() ctx: Context) {
    await this.botService.handleOtp(ctx);
  }

  // 📖 Hatm qo‘shish
  @Hears("📖 Hatmni qo'shish")
  async onHatim(@Ctx() ctx: Context) {
    await this.botService.incrementHatim(ctx);
  }

  // 📜 Ma’lumotni ko‘rish
  @Hears("📜 Ma'lumotim")
  async onInfo(@Ctx() ctx: Context) {
    await this.botService.showInfo(ctx);
  }

  // 📄 Sertifikat seriyasi
  @Hears("📄 Sertifikat seriyasi")
  async onCertificate(@Ctx() ctx: Context) {
    await this.botService.askCertificateSerial(ctx);
  }

  // Foydalanuvchi seriya yuborganda
  @On("text")
  async onText(@Ctx() ctx: Context) {
    await this.botService.handleText(ctx);
  }
}

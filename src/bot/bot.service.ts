import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Context, Markup } from "telegraf";
import { Bot } from "./models/bot.model";
import { SmsService } from "../sms/sms.service";

@Injectable()
export class BotService {
  private otpCache = new Map<string, string>();

  constructor(
    @InjectModel(Bot) private readonly botModel: typeof Bot,
    private readonly smsService: SmsService
  ) {}

  async start(ctx: Context) {
    const { id, first_name, last_name } = ctx.from!;
    const full_name = `${first_name ?? ""} ${last_name ?? ""}`.trim();

    const [user] = await this.botModel.findOrCreate({
      where: { telegram_id: id },
      defaults: { telegram_id: id, full_name },
    });

    await ctx.replyWithHTML(
      `Assalomu alaykum, <b>${full_name}</b>!\nIltimos, telefon raqamingizni yuboring.`,
      Markup.keyboard([
        Markup.button.contactRequest("📱 Raqamni yuborish"),
      ]).resize()
    );

    user.last_state = "awaiting_phone";
    await user.save();
  }

  async handleContact(ctx: Context, phone: string) {
    const id = ctx.from!.id;
    const user = await this.botModel.findOne({ where: { telegram_id: id } });
    if (!user) return ctx.reply("❌ Avval /start ni bosing.");

    const otp = this.generateOtp();
    this.otpCache.set(phone, otp);
    setTimeout(() => this.otpCache.delete(phone), 5 * 60 * 1000);

    await this.smsService.sendSMS(phone, otp);
    await ctx.reply(`📩 SMS yuborildi.\nIltimos, kodni kiriting.`);

    user.phone_number = phone;
    user.last_state = "awaiting_otp";
    await user.save();
  }

  async handleOtp(ctx: Context) {
    const id = ctx.from!.id;
    const user = await this.botModel.findOne({ where: { telegram_id: id } });
    if (!user) return ctx.reply("❌ Avval /start ni bosing.");

    const otp = (ctx.message as any).text?.trim();
    const cachedOtp = this.otpCache.get(user.phone_number);

    if (!cachedOtp) return ctx.reply("⏳ Kod muddati tugagan.");
    if (cachedOtp !== otp)
      return ctx.reply("❌ Noto‘g‘ri kod, qayta urinib ko‘ring.");

    user.last_state = "verified";
    await user.save();

    await ctx.reply("✅ Telefon raqamingiz tasdiqlandi!");
    await this.showMainMenu(ctx);
  }

  async askCertificateSerial(ctx: Context) {
    const id = ctx.from!.id;
    const user = await this.botModel.findOne({ where: { telegram_id: id } });
    if (!user) return ctx.reply("❌ Avval /start ni bosing.");

    user.last_state = "awaiting_certificate";
    await user.save();

    await ctx.reply("📄 Sertifikat seriya raqamini kiriting:");
  }

  async handleText(ctx: Context) {
    const id = ctx.from!.id;
    const text = ctx.message;
    const user = await this.botModel.findOne({ where: { telegram_id: id } });
    if (!user) return;

    if (user.last_state === "awaiting_certificate") {
      user.certificate_serial = text!.toString();
      user.last_state = "verified";
      await user.save();
      await ctx.reply("✅ Sertifikat seriyasi saqlandi.");
      await this.showMainMenu(ctx);
    }
  }

  async incrementHatim(ctx: Context) {
    const id = ctx.from!.id;
    const user = await this.botModel.findOne({ where: { telegram_id: id } });
    if (!user) return ctx.reply("❌ Avval /start ni bosing.");

    user.hatim_count += 1;
    await user.save();

    await ctx.reply(`📖 Hatmlar soni yangilandi: ${user.hatim_count}`);
  }

  async showInfo(ctx: Context) {
    const id = ctx.from!.id;
    const user = await this.botModel.findOne({ where: { telegram_id: id } });
    if (!user) return ctx.reply("❌ Avval /start ni bosing.");

    await ctx.replyWithHTML(
      `<b>Ism:</b> ${user.full_name}\n<b>Telefon:</b> ${user.phone_number}\n<b>Hatmlar:</b> ${user.hatim_count}\n<b>Sertifikat:</b> ${user.certificate_serial ?? "—"}`
    );
    console.log(user.certificate_serial)
  }







  
  async showMainMenu(ctx: Context) {
    await ctx.replyWithHTML(
      "🕌 <b>Qur’on Hatm Bot</b>\nAsosiy menyu:",
      Markup.keyboard([
        ["📖 Hatmni qo‘shish", "📜 Ma’lumotim"],
        ["📄 Sertifikat seriyasi"],
      ]).resize()
    );
  }

  private generateOtp() {
    // return Math.floor(1000 + Math.random() * 9000).toString();
    return "Bu Eskiz dan test";
  }
}

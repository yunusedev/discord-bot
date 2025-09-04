import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import db from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";

export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-mesaj")
    .setDescription("Kayıt mesajını ayarlama")
    .addStringOption((option) =>
      option.setName("mesaj").setDescription("Kayıt mesajı").setRequired(false)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const getMessage = interaction.options.getString("mesaj", false);
    const data = await db.findOne({ guild: interaction.guild?.id });
    if (!getMessage)
      return await Embed({
        title: "Kayıt mesajı",
        description: `İstediğiniz özelleştirmeleri kullanarak kayıt mesajı oluşturun, sıfırlamak için kayıt mesajına \`sıfırla\` yazın, Test için mesajı ayarladıktan sonra kayıt mesajına \`test\` yazın.
\`\`\`js
{sunucu:isim} : Sunucunun ismi
{sunucu:uye:sayi} : Sunucunun üye sayısı
{uye:etiket} : Üyeyi etiketler
{uye:tag} : Üyenin tagını verir
{uye:isim} : Üyenin ismini verir
{uye:guven} : Hesabın 15 günden eski olup olmadığına bakar
{uye:tarih} : Hesabın ne zaman açıldığını gösterir
{yetkili:rol} : Yetkili rolünü gösterir
{kayitsiz:rol} : Kayıtsız rolünü gösterir
\`\`\``,
        interaction,
      });
    if (getMessage.toLowerCase() == "sıfırla") {
      if (!data?.register?.message)
        return await Embed({
          title: "Veri bulunamadı",
          description: "Kayıt mesajı zaten sıfırlanmış veya hiç ayarlanmamış.",
          interaction,
        });
      await db.findOneAndUpdate(
        { guild: interaction.guild?.id },
        { $set: { "register.message": null } }
      );
      return await Embed({
        title: "Sıfırlandı",
        description: "Kayıt mesajı başarılı bir şekilde sıfırlandı.",
        interaction,
      });
    }
    if (getMessage.toLowerCase() == "test") {
      if (!data?.register?.message)
        return await Embed({
          title: "Veri bulunamadı",
          description:
            "Test için gerekli kayıt mesajı bulunamadı. Ayarlamak için:\n```js\n/kayıt-mesaj```",
          interaction,
        });
        const week = 1296000000 // 15 day;
        const getCreated = Date.now() - interaction.user.createdTimestamp;
        let safe = getCreated > week;
        const registerMessage = data?.register?.message
        .replaceAll("{sunucu:isim}", interaction.guild?.name ?? "Bilinmiyor")
        .replaceAll("{sunucu:uye:sayi}", interaction.guild?.memberCount.toString() ?? "Bilinmiyor")
        .replaceAll("{uye:etiket}", `${interaction.user}`)
        .replaceAll("{uye:tag}", interaction.user.tag)
        .replaceAll("{uye:guven}", `${safe ? "Güvenli" : "Tehlikeli"}`)
        .replaceAll("{uye:tarih}", interaction?.user?.createdAt.toLocaleDateString("tr-TR"))
        .replaceAll("{yetkili:rol}", data?.register?.staff ? `<@&${data?.register.staff}>` : "Rol Ayarlı Değil")
        .replaceAll("{kayitsiz:rol}", data?.register?.non_registered ? `<@&${data?.register.non_registered}>` : "Rol Ayarlı Değil")
        .replaceAll("{uye:isim}", interaction.user.username);
        return await Embed({
            title: "Sunucuya Hoş Geldin, "+interaction.user.username,
            description: `${registerMessage}`,
            showThumbnail: true,
            interaction
        })
    }
    await db.findOneAndUpdate(
      { guild: interaction.guild?.id },
      { $set: { "register.message": getMessage } }
    );
    return await Embed({
      title: "Başarılı",
      description:
        "Kayıt mesajı başarılı bir şekilde ayarlandı. Test için `/kayıt-mesaj test` yazmanız yeterlidir.",
      interaction,
    });
  },
};

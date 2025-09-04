import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import db from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";

export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-tag")
    .setDescription("Kayıt olanlara verilen tag")
    .addStringOption((option) =>
      option
        .setName("tag")
        .setDescription("Kayıt tagını belirle")
        .setRequired(false)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const guildData = await db.findOne({ guild: interaction.guild?.id });
    const tag = interaction.options.getString("tag", false);
    if (!tag) {
      return await Embed({
        title: "Kayıt Tag",
        description: `Kayıt tagını ayarlamak için aşağıdaki parametreleri kullanabilirsin. Sıfırlamak istiyorsan \`sıfırla\` yazman yeterli.
\`\`\`js
{uye:isim}: Üye ismi
\`\`\``,
        interaction,
      });
    }
    if (tag.toLowerCase() == "sıfırla") {
      if (!guildData?.register?.tag) {
        return await Embed({
          title: "Hata",
          description:
            "Kayıt tag zaten hiç ayarlanmamış veya zaten sıfırlanmış.",
          interaction,
        });
      }
      await db.findOneAndUpdate(
        { guild: interaction.guild?.id },
        { $set: { "register.tag": null } }
      );
      return await Embed({
        title: "Kayıt tag sıfırlandı",
        description: "Kayıt tag başarılı bir şekilde `sıfırlandı.`",
        interaction,
      });
    }
    await db.findOneAndUpdate(
      { guild: interaction.guild?.id },
      { $set: { "register.tag": tag } }
    );
    return await Embed({
      title: "Kayıt tag ayarlandı",
      description: `Kayıt tag başarılı bir şekilde \`${tag.replaceAll(
        "{uye:isim}",
        interaction.user.username
      )}\` olarak ayarlandı.`,
      interaction,
    });
  },
};

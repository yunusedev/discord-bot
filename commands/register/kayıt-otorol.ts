import {
  ChatInputCommandInteraction,
  Client,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import db from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";
export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-otorol")
    .setDescription("Sunucuya giren kullanıcılara kayıtsız rolü verir")
    .addBooleanOption((option) =>
      option
        .setName("aktif")
        .setDescription("Aktif hale getir")
        .setRequired(true)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (
    interaction: ChatInputCommandInteraction,
  ) => {
    const get = interaction.options.getBoolean("aktif", true);
    await db.findOneAndUpdate(
      { guild: interaction.guild?.id },
      { $set: { "register.autorole": Boolean(get) } }
    );
    return await Embed({
      title: "Kayıt otorolü ayarlandı",
      description: `Kayıt otorolü başarıyla \`${
        get ? "aktifleştirildi" : "kapatıldı"
      }\`
\`\`\`js
kayıt otorolü: ${get ? "Aktif" : "Pasif"}
\`\`\``,
      interaction,
    });
  },
};

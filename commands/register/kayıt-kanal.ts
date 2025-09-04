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
    .setName("kayıt-kanal")
    .setDescription("Kayıt kanalı")
    .addChannelOption((option) =>
      option
        .setName("kanal")
        .setDescription("Kayıt yapılacak kanal")
        .setRequired(true)
    )
    .addChannelOption((option) =>
      option
        .setName("log")
        .setDescription("Kayıt loglarını tutar.")
        .setRequired(false)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (
    interaction: ChatInputCommandInteraction,
    client: Client
  ) => {
    const getChannel = interaction.options.getChannel("kanal", true);
    const getLog = interaction.options.getChannel("log", false);
    if (getLog) {
      await db.findOneAndUpdate(
        { guild: interaction.guild?.id },
        { $set: { "register.log": getLog?.id } }
      );
    }
    await db.findOneAndUpdate(
      { guild: interaction.guild?.id },
      { $set: { "register.channel": getChannel.id } }
    );
    return await Embed({
      title: "Kayıt kanalı ayarlandı",
      description: `Kayıt kanalı başarılı bir şekilde <#${getChannel.id}>, ${
        getLog ? `Kayıt logu <#${getLog?.id}>` : ""
      } olarak ayarlandı
\`\`\`js
Kayıt kanalı: ${getChannel.name}${
        getLog ? `\nKayıt log kanalı: ${getLog.name}` : ""
      }
\`\`\``,
      interaction,
    });
  },
};

import { EmbedBuilder } from "@discordjs/builders";
import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { color } from "../../configs/config.json";
export default {
  data: new SlashCommandBuilder()
    .setName("yardım")
    .setDescription("Yardım menüsü"),
  helper: {
    open: true,
    permission: PermissionFlagsBits.SendMessages,
    category: "none",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const categories = ["otocevap", "kayıt", "bot"];
    const commandKeys = Array.from(interaction.client.commands.keys());

    const filterHelp = Array.from(interaction.client.commands.entries())
      .filter(([key, cmd]) => categories.includes(cmd.helper.category))
      .map(([key, cmd]) => `${key} → ${cmd.description}`)
      .join("\n");

    await interaction.reply({
      embeds: [
        {
          author: {
            name: `${interaction.client.user.username} | Yardım`,
            icon_url: interaction.client.user.displayAvatarURL(),
          },
          color: parseInt(color.slice(1), 16),
          description: `${interaction.client.user.username} | Yardım menüsüne **hoş geldiniz.** Aşağıdan komut listesini görebilirsin.

\`\`\`js
${filterHelp}
\`\`\``,
          footer: {
            text: interaction.client.user.username,
            icon_url: interaction.client.user.displayAvatarURL(),
          },
        },
      ],
    });
  },
};

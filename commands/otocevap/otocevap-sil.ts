import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Quick } from "../../database/quick";
import { Embed } from "../../helpers/Embed/Embed";

export default {
  data: new SlashCommandBuilder()
    .setName("otocevap-sil")
    .setDescription("Otocevap değerlerini siler.")
    .addStringOption((option) =>
      option
        .setName("anahtar")
        .setDescription("Anahtar değerini girerek otocevabı sil")
        .setRequired(true)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "otocevap",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const data = await Quick();
    const key = interaction.options.getString("anahtar", true);
    const items: { key: string; value: any }[] = await data.get(
      `${interaction?.guild?.id}.otocevap`
    );
    const exits =
      Array.isArray(items) &&
      items.some((item) => item.key.toLowerCase() == key.toLowerCase());
    if (!exits)
      return await Embed({
        title: "Hata",
        description: `Girdiğiniz \`${key}\` değeri bulunamadı.`,
        interaction,
      });
    const findItemIndex = items.findIndex(
      (item) => item.key.toLowerCase() == key.toLowerCase()
    );
    items.splice(findItemIndex, 1);
    await data.set(`${interaction.guild?.id}.otocevap`, items);
    await data.loadCache()
    return await Embed({
      title: "Başarılı",
      description: `\`${key}\` anahtarı başarılı bir şekilde otocevap listesinden kaldırıldı.

\`\`\`js
${key} - Kaldırıldı
\`\`\``,
      interaction,
    });
  },
};

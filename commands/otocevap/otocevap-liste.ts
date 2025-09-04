import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";
import { Quick } from "../../database/quick";

export default {
  data: new SlashCommandBuilder()
    .setName("otocevap-liste")
    .setDescription("Otocevap anahtar/değer listesi"),
  helper: {
    open: true,
    permission: PermissionFlagsBits.SendMessages,
    category: "otocevap",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const data = await Quick();

    const getList = await data.get(`${interaction.guild?.id}.otocevap`);
    if (!Array.isArray(getList))
      return await Embed({
        title: "Hata",
        description:
          "Otocevap listesi bulunamadı. Oluşturmak için:\n```js\n/otocevap-ekle```",
        interaction,
      });
    const cevaplar = getList
      .map(
        (item) =>
          `${item.key} : ${
            item.value.length > 60
              ? item.value.slice(0, 60) + "..."
              : item.value
          }`
      )
      .join("\n");
    return await Embed({
      title: "Otocevap listesi",
      description: `Otocevap listesi aşağıda gözükmektedir. Silme işlemi anahtar ismine göre yapılmaktadır.
\`\`\`js
Anahtar : Değer
${cevaplar}
\`\`\``,
      interaction,
    });
  },
};

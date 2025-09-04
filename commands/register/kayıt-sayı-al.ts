import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";
// @ts-ignore
import { Database } from "quickmongo";
import { mongo } from "../../configs/config.json";
import { Quick } from "../../database/quick";
export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-sayı-al")
    .setDescription("Yetkili kullanıcının kayıt sayısını azaltır")
    .addUserOption((option) =>
      option
        .setName("kullanıcı")
        .setDescription("Alacağın kullanıcıyı seç")
        .setRequired(true)
    )
    .addNumberOption((option) =>
      option
        .setName("al")
        .setDescription("Ne kadar alacağını seç")
        .setRequired(true)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    let db = await Quick();

    const number = interaction.options.getNumber("al", true);
    const user = interaction.options.getUser("kullanıcı", true);
    const sayi = (await db.get(`${interaction.guild?.id}.${user.id}.registerCount`)) ?? 0;
    if(sayi - number < 0) return await Embed({
        title: "Hata",
        description: "Kayıt alındıktan sonra toplam kayıt sayısı negatif halde olamaz.",
        interaction
    })
    await db.subtract(
      `${interaction.guild?.id}.${user.id}.registerCount`,
      Number(number)
    );
    await db.loadCache()
    return await Embed({
      title: "Başarılı",
      description: `${user.tag} kullanıcısından \`${number}\` kayıt sayısı alındı.
\`\`\`js
Alınan kayıt sayısı: ${number}
Kullanının toplam kayıt sayısı: ${sayi-number}
\`\`\`
`,
      interaction,
    });
  },
};

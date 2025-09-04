import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";
// @ts-ignore
import { Quick } from "../../database/quick";
export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-sayı-ver")
    .setDescription("Yetkili kullanıcının kayıt sayısını artırır")
    .addUserOption((option) =>
      option
        .setName("kullanıcı")
        .setDescription("Vereceğin kullanıcıyı seç")
        .setRequired(true)
    )
    .addNumberOption((option) =>
      option
        .setName("ver")
        .setDescription("Ne kadar vereceğini seç")
        .setRequired(true)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    let db = await Quick();
    const number = interaction.options.getNumber("ver", true);
    if(number > 10000) return await Embed({
        title: "Erişim reddi",
        description: "Bir yetkiliye `10.000`'den fazla kayıt veremezsin.",
        interaction
    })
    const user = interaction.options.getUser("kullanıcı", true);
    const sayi = (await db.get(`${interaction.guild?.id}.${user.id}.registerCount`)) ?? 0;
    await db.add(
      `${interaction.guild?.id}.${user.id}.registerCount`,
      Number(number)
    );
    await db.loadCache()
    return await Embed({
      title: "Başarılı",
      description: `${user.tag} kullanıcısına \`${number}\` kayıt sayısı eklendi
\`\`\`js
Eklenen kayıt sayısı: ${number}
Kullanıcıya toplam eklenen kayıt sayısı: ${sayi+number}
\`\`\`
`,
      interaction,
    });
  },
};

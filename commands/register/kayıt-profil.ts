import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";
import { registerDb as Register } from "../../database/schema/Register";
import db from "../../database/schema/General";
import { Quick } from "../../database/quick";
export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-profil")
    .setDescription("Sunucunun/Kullanıcının kayıt profili")
    .addUserOption((option) =>
      option
        .setName("kullanıcı")
        .setDescription("Etiketlediğiniz kullanıcının bilgilerini gösterir")
        .setRequired(false)
    ),
  helper: {
    open: true,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const database = await Quick();

    const data = await db.findOne({ guild: interaction.guild?.id });
    const r = data?.register;
    if (
      !r ||
      !r?.staff ||
      !r?.boy ||
      !r?.girl ||
      !r?.non_registered ||
      !r?.channel
    )
      return await Embed({
        title: "Erişim reddi",
        description:
          "Bu komudu kullanmak için kayıt sistemini kurman lazım.\n```js\n/kayıt-kur```",
        interaction,
      });
    const staff = interaction.guild?.roles.cache.get(r.staff);
    const boy = interaction.guild?.roles.cache.get(r.boy);
    const girl = interaction.guild?.roles.cache.get(r.girl);
    const rUser = interaction.guild?.roles.cache.get(r.non_registered);
    const channel = interaction.guild?.channels.cache.get(r.channel);
    if (!staff || !boy || !girl || !rUser || !channel)
      return await Embed({
        title: "Erişim reddi",
        description:
          "Kurulan kayıt sisteminde bazı rol veya kanallar silinmiş olabilir. Sistemi tekrardan kurunuz.",
        interaction,
      });
    const member = interaction.guild?.members.cache.get(interaction.user.id);
    if (!member?.roles.cache.has(staff.id))
      return await Embed({
        title: "Erişim reddi",
        description:
          "Bu komudu kullanabilmek için <@&" +
          staff.id +
          "> rolüne sahip olman lazım.",
        interaction,
      });
    let week = 1000 * 60 * 60 * 24 * 7; //7 gün (1hafta)
    const user = interaction.options.getUser("kullanıcı", false);
    const getRegister = await Register.find({ guild: interaction.guild?.id });
    const getLastRegister = await Register.findOne({
      guild: interaction.guild?.id,
    }).sort({ createdAt: -1 });
    const getLastWeek = getRegister.filter((item) => {
      const itemTime = Date.now() - Number(item.createdAt);
      return itemTime < week;
    });
    const mostRegisterReduce = getRegister.reduce((acc, b) => {
      acc[b.staff] = (acc[b.staff] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostRegister = Object.keys(mostRegisterReduce).reduce((acc, s) => {
      return (mostRegisterReduce[s] ?? 0) > (mostRegisterReduce[acc] ?? 0)
        ? s
        : acc;
    });
    const mostRegisterWeekReduce = getLastWeek.reduce((acc, b) => {
      acc[b.staff] = (acc[b.staff] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const mostRegisterWeek = Object.keys(mostRegisterWeekReduce).reduce(
      (acc, s) => {
        return (mostRegisterWeekReduce[s] ?? 0) >
          (mostRegisterWeekReduce[acc] ?? 0)
          ? s
          : acc;
      }
    );
    if (!user)
      return await Embed({
        title: "Sunucu kayıt bilgileri",
        showThumbnail: true,
        description: `Sunucu kayıt bilgileri aşağıda \`yazmaktadır.\`

\`\`\`js
Toplam kayıt sayısı: ${getRegister.length}
Son kayıt bilgisi:
 > Kayıt eden: ${
   interaction.guild?.members.cache.get(getLastRegister?.staff as any)?.user
     .tag ?? "Bulunamadı"
 }
 > Kayıt olan: ${
   interaction.guild?.members.cache.get(getLastRegister?.user as any)?.user
     .tag ?? "Bulunamadı"
 }
Son 7 gün kayıt sayısı: ${getLastWeek.length}
En çok kayıt yapan yetkili: ${
          interaction.guild?.members.cache.get(mostRegister)?.user.tag ??
          "Bilinmiyor"
        }
Son 7 gün en çok kayıt yapan yetkili: ${
          interaction.guild?.members.cache.get(mostRegisterWeek)?.user.tag ??
          "Bilinmiyor"
        }
\`\`\`
`,
        interaction,
      });
    const user_member = interaction.guild?.members.cache.get(user.id);
    if (!user_member?.roles.cache.has(staff.id))
      return await Embed({
        title: "Erişim reddi",
        description:
          "Bu kullanıcı yetkili rolüne sahip olmadığından veriler gösterilemiyor.",
        interaction,
      });
      const user_register = await Register.find({guild: interaction.guild?.id, staff: user_member.user.id});
      const user_register_last = await Register.findOne({guild: interaction.guild?.id, staff: user_member.user.id}).sort({ createdAt:-1 });
      const user_last_week = user_register.filter(item => {
        return Number(item.createdAt) > Number(Date.now() - week)
      });
      const sortFirst = user_register.reduce((a, b) => {
        a[b.staff] = (a[b.staff]||0) + 1;
        return a;
      }, {} as Record<string, number>)
      const sortedItems = Object.keys(sortFirst).sort((a,b) => {
        return Number(sortFirst[b]) - Number(sortFirst[a])
      });
      const getSıralama = sortedItems.findIndex(item => item == user_member.id);
      const rCount = await database.get(`${interaction.guild?.id}.${user_member.id}.registerCount`) ?? 0;
      return await Embed({
      title: `${user.username} | Kullanıcı kayıt bilgileri`,
      description: `${user.tag} kullanıcısının kayıt bilgileri aşağıda \`yazmaktadır.\`

\`\`\`js
Toplam kayıt sayısı: ${user_register.length + rCount}
Son kayıt bilgisi:
 > Kayıt olan: ${interaction.guild?.members.cache.get(user_register_last?.user as any)?.user.tag ?? "Bulunamadı"}
Son 7 gün kayıt sayısı: ${user_last_week.length}
Sıralama: ${getSıralama + 1}.
\`\`\``,
      interaction,
    });
  },
};

import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  SlashCommandBuilder,
  TextChannel,
} from "discord.js";
import db from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";
import { registerDb as Register } from "../../database/schema/Register";
import { color as embedColor } from "../../configs/config.json";
export default {
  data: new SlashCommandBuilder()
    .setName("kayıt")
    .setDescription("Kullanıcıyı kayıt et")
    .addUserOption((option) =>
      option
        .setName("üye")
        .setDescription("Kayıt edilecek kişi")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("tip")
        .setDescription(
          "Kayıt edilecek kişinin cinsiyeti (belirtilmezse: erkek)"
        )
        .setRequired(false)
        .addChoices(
          { name: "Erkek", value: "boy" },
          { name: "Kadın", value: "girl" }
        )
    )
    .addStringOption((option) =>
      option
        .setName("isim")
        .setDescription("Kayıt edilecek kişinin ismi")
        .setRequired(false)
    ),
  helper: {
    open: true,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const data = await db.findOne({ guild: interaction.guild?.id });
    const r = data?.register;
    if (!r || !r?.boy || !r.channel || !r.girl || !r.staff || !r.non_registered)
      return await Embed({
        title: "Kayıt sistemi kurulmamış",
        description:
          "Bu komutu kullanmak için kayıt sistemini kurman lazım.\n```js\n/kayıt-kur -> kayıt sistemini kur```",
        interaction,
      });
    const staff = interaction.guild?.roles.cache.get(r.staff);
    const boy = interaction.guild?.roles.cache.get(r.boy);
    const girl = interaction.guild?.roles.cache.get(r.girl);
    const rUser = interaction.guild?.roles.cache.get(r.non_registered);
    const rCh = interaction.guild?.channels.cache.get(r.channel);
    if (!staff || !boy || !girl || !rUser || !rCh)
      return await Embed({
        title: "Hata",
        description:
          "Kayıt rollerinden veya kanallarından bazıları bulunamadı. Lütfen tekrar ayarlayın",
        interaction,
      });
    const member = interaction.guild?.members.cache.get(interaction.user.id);
    if (!member?.roles.cache.has(staff.id))
      return await Embed({
        title: "Erişim reddi",
        description: `Bu komutu kullanmak için <@&${staff.id}> rolüne sahip olman lazım`,
        interaction,
      });

    const user = interaction.options.getUser("üye", true);
    const type = interaction.options.getString("tip", false);
    const name = interaction.options.getString("isim", false);
    const u = interaction?.guild?.members.cache.get(user.id);
    if (!u) return;
    if (u.user.bot)
      return await Embed({
        title: "Yanlış kullanım",
        description: "Bir botu kayıt edemezsin",
        interaction,
      });
    if (!u.roles.cache.has(rUser.id))
      return await Embed({
        title: "Erişim reddi",
        description:
          "Kayıt etmeye çalıştığın kişi <@&" +
          rUser.id +
          "> rolüne sahip değil.",
        interaction,
      });
    let lastName = u.user.username;
    if (name && data?.register?.tag)
      lastName = `${data.register.tag.replace("{uye:isim}", name)}`;
    if (name && !data?.register?.tag) lastName = `${name}`;
    if (!name && !data?.register?.tag) lastName = `${u.user.username}`;
    if (!name && data?.register?.tag)
      lastName = `${data.register.tag.replace("{uye:isim}", u.user.username)}`;
    u.roles.remove(rUser.id);
    if (boy) {
      u.roles.add(boy.id);
    } else if (girl) {
      u.roles.add(girl.id);
    }
    u.setNickname(lastName);
    const getType = type ? (type == "boy" ? "erkek" : "kız") : "erkek";
    const newUser = new Register({
        guild: interaction.guild?.id,
        staff: interaction.user.id,
        user: u.user.id,
        gender: getType,
        name: lastName,
        createdAt: Date.now(),
    })
    await newUser.save();
    await Embed({
      title: "Kayıt edildi",
      description: `**${u.user.tag} | başaryla kayıt edildi.**

\`\`\`js
Kayıt Edilen: ${u.user.username}
Kayıt Eden: ${interaction.user.username}
\`\`\`
`,
      interaction,
    });
    if (data?.register?.log) {
      const getLogCh = interaction?.guild?.channels.cache.get(
        data.register.log
      );
      if (!getLogCh) return;
      const logEmbed = new EmbedBuilder()
        .setAuthor({
          name: `${u.user.username}, kayıt edildi`,
          iconURL: u.user.displayAvatarURL(),
        })
        .setDescription(
          `**${u.user}, başarıyla ${
            interaction.user
          } tarafından kayıt edildi**

\`\`\`js
Kayıt Olan : ${u.user.tag}
Kayıt Eden : ${interaction.user.tag}
Kayıt türü : ${type ? (type == "boy" ? "Erkek" : "Kız") : "Erkek"}
\`\`\`
`
        )
        .setTimestamp()
        .setColor(embedColor as any)
        .setFooter({
          text: u.user.username,
          iconURL: u.user.displayAvatarURL(),
        });

      if (getLogCh instanceof TextChannel)
        getLogCh.send({ embeds: [logEmbed] });
    }
  },
};

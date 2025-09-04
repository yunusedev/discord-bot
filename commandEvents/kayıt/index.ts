import { EmbedBuilder, Events, GuildMember, TextChannel } from "discord.js";
import db from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";
import { color as embedColor } from "../../configs/config.json";
export default {
  type: "on",
  event: Events.GuildMemberAdd,
  component: async (member: GuildMember) => {
    const data = await db.findOne({ guild: member.guild.id });
    if (
      !data?.register?.boy ||
      !data?.register?.girl ||
      !data?.register.staff ||
      !data?.register.non_registered ||
      !data.register.channel
    )
      return;
    const getBoyRole = member.guild.roles.cache.get(data.register.boy);
    const getGirlRole = member.guild.roles.cache.get(data.register.girl);
    const getStaffRole = member.guild.roles.cache.get(data.register.staff);
    const getNonRegisteredRole = member.guild.roles.cache.get(
      data.register.non_registered
    );
    const getChannel = member.guild.channels.cache.get(data.register.channel);
    if (
      !getBoyRole ||
      !getGirlRole ||
      !getStaffRole ||
      !getNonRegisteredRole ||
      !getChannel
    )
      return;
    if (data.register.autorole) {
      member.roles.add(data.register.non_registered);
    }
    const messages = [
      "Bir ışık belirdi. 👋 {uye:isim}",
      "Gölgelerden çıkıp geldin, {uye:isim}. 🔥",
      "Yeni güç seninle, {uye:isim}. ⚡",
      "Rüzgar gibi geldin, {uye:isim}. 🌪️",
      "Her yer seninle aydınlandı, {uye:isim}. 💥",
      "Sahne senin, {uye:isim}. 🎤",
    ];
    const week = 1296000000; // 15 day
    let safe;
    const isSafe = Date.now() - member.user.createdTimestamp;
    if (isSafe > week) safe = "Güvenilir";
    if (isSafe < week) safe = "Tehlikeli";

    const randomMessages = messages[
      Math.floor(Math.random() * messages.length)
    ]?.replaceAll("{uye:isim}", member.user.username);

    const embed = data.register.embed;
    const currentMsg = data.register.message
      ? data.register.message
      : `**Sunucumuza hoş geldin, {uye:etiket}**

**Seninle birlikte {sunucu:uye:sayi} kişiyiz**.

**Kayıt olmak için {yetkili:rol} sahiplerini beklemen yeterlidir**.

\`\`\`js
Hesap Oluşturulma Tarihi : {uye:tarih}
Güvenilirlik : {uye:guven}
\`\`\``;
    const msg = currentMsg
      .replaceAll("{uye:tag}", member.user.tag)
      .replaceAll("{uye:etiket}", member.user.toString())
      .replaceAll("{uye:isim}", member.user.username.toString())
      .replaceAll(
        "{uye:tarih}",
        member.user.createdAt.toLocaleDateString("tr-TR")
      )
      .replaceAll("{uye:guven}", safe?.toString() ?? "Bilinmiyor")
      .replaceAll("{yetkili:rol}", `<@&${data.register.staff}>`)
      .replaceAll("{kayitsiz:rol}", `<@&${data.register.non_registered}>`)
      .replaceAll("{sunucu:isim}", member.guild.name)
      .replaceAll("{sunucu:uye:sayi}", member.guild.memberCount.toString());
    const color = data.register.embed_color
      ? data.register.embed_color
      : embedColor;
    let ch = member.guild.channels.cache.get(data.register.channel);
    if (embed) {
      const embedMsg = new EmbedBuilder()
        .setAuthor({
          name: `${randomMessages}`,
          iconURL: member.user.displayAvatarURL() as string,
        })
        .setDescription(msg as string)
        .setColor(color as any)
        .setFooter({
          text: member.user.username,
          iconURL: member.user.displayAvatarURL() as string,
        })
        .setTimestamp()
        .setThumbnail(member.user.displayAvatarURL() as string);
      if (ch instanceof TextChannel) {
        await ch.send({
          embeds: [embedMsg],
        });
      }
    } else if (!embed) {
      if (ch instanceof TextChannel) {
        await ch.send(`${msg}`);
      }
    }
    if (data.register.log) {
      const logCh = member.guild.channels.cache.get(data.register.log);
      if (!logCh) return;
      const staff = member.guild.roles.cache.get(data.register.staff);
      const logEmbed = new EmbedBuilder()
        .setAuthor({
          name: `${member.user.username}, Sunucuya katıldı`,
          iconURL: member.user.displayAvatarURL() as string,
        })
        .setDescription(
          `\`${member.user.username}\`, sunucuya katıldı. Kayıt bekleniyor.

Kullanıcıya <@&${data.register.non_registered}> rolü verildi.

\`\`\`js
${member.user.username} - Katıldı
${staff?.name} - Yetkili Bekleniyor
\`\`\``
        )
        .setTimestamp()
        .setFooter({
          text: member.user.username,
          iconURL: member.user.displayAvatarURL(),
        })
        .setColor(embedColor as any)
        .setThumbnail(member.user.displayAvatarURL());
      if (logCh instanceof TextChannel) {
        await logCh.send({
          embeds: [logEmbed],
        });
      }
    }
  },
};

import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import db from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";

export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-ayarlar")
    .setDescription("Kayıt ayarları"),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const getGuild = await db.findOne({ guild: interaction.guild?.id });
    const r = getGuild?.register;
    const registerFields = Object.entries(r || {}).map(([key, value]) => {
      if (!key)
        return {
          name: "Bulunamayan veri",
          value: "Veri bulunamadı",
          inline: true,
        };
      const newkey = key
        .replaceAll("boy", "Kayıt erkek rol")
        .replaceAll("girl", "Kayıt kız rol")
        .replaceAll("staff", "Kayıt yetkili rol")
        .replaceAll("non_registered", "Kayıtsız rol")
        .replaceAll("autorole", "Kayıt otorol")
        .replaceAll("embed_color", "Kayıt Embed renk")
        .replaceAll("embed", "Kayıt Embed")
        .replaceAll("channel", "Kayıt kanal")
        .replaceAll("log", "Kayıt log kanal")
        .replaceAll("message", "Kayıt mesajı")
        .replaceAll("tag", "Kayıt ototag");
      let val = value;
      if (typeof val == "string") {
        if (val.length > 20) val = "`Ayarlanmış`";
        const getChannel = interaction.guild?.channels.cache.get(val) ?? null;
        if (getChannel) val = "<#" + getChannel.id + ">";
        const getRole = interaction.guild?.roles.cache.get(val) ?? null;
        if (getRole) val = `<@&${getRole.id}>`;
        if (val.length < 32 && !getRole && !getChannel) val = `\`${val}\``;
      }
      if (val == null) val = "`Ayarlanmamış`";
      if (typeof val == "boolean" && val == true) val = "`Aktif`";
      if (typeof val == "boolean" && val == false) val = "`Pasif`";
      return {
        name: newkey,
        value: `${val}`,
        inline: true,
      };
    });
    return await Embed({
      title: "Kayıt Ayarları",
      description: "Kayıt ayarlarını aşağıdan görebilirsin.",
      fields: registerFields,
      interaction,
    });
  },
};

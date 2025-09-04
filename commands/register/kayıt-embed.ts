import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import Color from "color";
import db from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";
export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-embed")
    .setDescription("Kayıt mesajının nasıl gözükeceğini belirler")
    .addBooleanOption((option) =>
      option
        .setName("embed")
        .setDescription(
          "Kayıt mesajı normal mi? Yoksa Embed şeklinde mi görülsün?"
        )
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("embed-renk")
        .setDescription("Embedin solundaki rengi HEX kodu ile giriniz")
        .setRequired(false)
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const get = interaction.options.getBoolean("embed", true);
    const getColor = interaction.options.getString("embed-renk", false);
    let colorTest = false;
    if(getColor && get == false) return await Embed({
        title: "Hata!",
        description:"Embed seçeneği kapalıyken Embed Renk seçeneği `aktifleştirilemez.`",
        interaction
    })
    if (getColor) {
      try {
        const c = Color(getColor);
        if(getColor.length < 7) return await Embed({
            title: "Geçersiz Format",
            description: "HEX kodu, 6 haneli sayılardan oluşmalıdır. Örnek:\n```css\n#1e1e1e```",
            interaction
        })
        colorTest = true;
        await db.findOneAndUpdate(
          { guild: interaction.guild?.id },
          { $set: { "register.embed_color": getColor } }
        );
      } catch (err) {
        return await Embed({
          title: "Geçersiz Kod",
          description: `Girdiğin HEX kodu, \`${getColor}\` geçersiz.`,
          interaction,
        });
      }
    }
    await db.findOneAndUpdate(
      { guild: interaction.guild?.id },
      { $set: { "register.embed": get } }
    );
    return await Embed({
      title: "Başarılı.",
      description: `Kayıt Embed başarıyla \`${get ? "aktifleştirildi" : "kapatıldı"}\`${
        colorTest ? `, kayıt Embed-Renk \`aktifleştirildi\`` : ""
      }
\`\`\`js
Kayıt Embed: ${get ? "Aktif" : "Pasif"}${
        colorTest ? `\nKayıt Embed Renk: ${getColor}` : ""
      }
\`\`\``,
      interaction,
    });
  },
};

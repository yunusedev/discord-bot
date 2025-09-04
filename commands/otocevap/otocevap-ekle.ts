import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";
import { Quick } from "../../database/quick";

export default {
  data: new SlashCommandBuilder()
    .setName("otocevap-ekle")
    .setDescription("Otocevap ekleme")
    .addStringOption((option) =>
      option
        .setName("anahtar")
        .setDescription("Kullanıcı bu anahtarı girerek cevap alır.")
        .setRequired(false)
    )
    .addStringOption((option) =>
      option
        .setName("değer")
        .setDescription("Anahtar girildiğinde verilen değer")
    ),
  helper: {
    open: true,
    permission: PermissionFlagsBits.Administrator,
    category: "otocevap",
  },
  component: async (interaction: ChatInputCommandInteraction) => {
    const data = await Quick();
    const key = interaction.options.getString("anahtar", false);
    const value = interaction.options.getString("değer", false);
    if (!key || !value) {
      return await Embed({
        title: "Otocevap Ekle",
        description: `**Otocevap parametreleri aşağıda verilmiştir.**

\`\`\`js
{uye:isim} : Üyenin ismi
{uye:etiket} : Üyenin etiketi
{uye:tag} : Üyenin tagı
{sunucu:isim} : Sunucunun ismi
{sunucu:uye:sayi} : Sunucdaki üye sayısı
{tarih} : Bugünün tarihi
{saat} : Şu anki saat
{gun} : Şu anki gün
{kanal} : Aktif kanalın etiketi
{kanal:isim} : Aktif kanalın ismi
\`\`\``,
        interaction,
      });
    }
    const getOtocevap = await data.fetch(`${interaction.guild?.id}.otocevap`);
    if (Array.isArray(getOtocevap)) {
      const exists =
        Array.isArray(getOtocevap) &&
        getOtocevap.some((item) => item.key.toLowerCase() == key.toLowerCase());
      if (exists)
        return await Embed({
          title: "Hata",
          description: "Aynı anahtar değerini 2.kez giremezsiniz.",
          interaction,
        });
      if (getOtocevap.length > 20)
        return await Embed({
          title: "Hata",
          description:
            "Şu anlık sadece 20 tane otocevap ekleyebilirsin. İleride artıracağız, merak etme.",
          interaction,
        });
    }
    await data.push(`${interaction.guild?.id}.otocevap`, {
      key,
      value,
    });
    await data.loadCache();
    
    return await Embed({
      title: "Otocevap eklendi",
      description: `Otocevap başarıyla ayarlandı. Listenden anahtar değerine bakabilirsin.
        
\`\`\`js
Otocevap :
 > ${key} / ${value.length > 60 ? value.slice(0, 60) + "..." : value}
\`\`\``,
      interaction,
    });
  },
};

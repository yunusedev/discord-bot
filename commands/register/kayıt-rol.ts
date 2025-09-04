import {
  ChatInputCommandInteraction,
  Client,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import database from "../../database/schema/General";
import { Embed } from "../../helpers/Embed/Embed";
export default {
  data: new SlashCommandBuilder()
    .setName("kayıt-rol")
    .setDescription("Kayıt kayıtsız/erkek/kadın/yetkili rolleri")
    .addRoleOption((option) =>
      option
        .setName("yetkili-rol")
        .setDescription("Kayıt yetkili rolü")
        .setRequired(true)
    )
    .addRoleOption((option) =>
      option
        .setName("kayıtsız-rol")
        .setDescription("Sunucuya ilk girenlere verilir")
        .setRequired(true)
    )
    .addRoleOption((option) =>
      option
        .setName("erkek-rol")
        .setDescription("Kayıt erkek rolü")
        .setRequired(true)
    )
    .addRoleOption((option) =>
      option
        .setName("kız-rol")
        .setDescription("Kayıt kız rolü")
        .setRequired(true)
    ),
  helper: {
    open: false,
    permission: PermissionFlagsBits.Administrator,
    category: "kayıt",
  },
  component: async (
    interaction: ChatInputCommandInteraction,
    client: Client,
    db: typeof database
  ) => {
    const getNoRegistered = interaction.options.getRole("kayıtsız-rol", true);
    const staff = interaction.options.getRole("yetkili-rol", true);
    const getBoy = interaction.options.getRole("erkek-rol", true);
    const getGirl = interaction.options.getRole("kız-rol", true);

    await db.findOneAndUpdate(
      { guild: interaction.guild?.id },
      {
        $set: {
          "register.boy": getBoy?.id,
          "register.girl": getGirl?.id,
          "register.staff": staff.id,
          "register.non_registered": getNoRegistered.id,
        },
      }
    );
    return await Embed({
      title: "Kayıt rolleri ayarlandı.",
      description:
        "Kayıt erkek rolü, <@&" +
        getBoy.id +
        ">, kız rolü <@&" +
        getGirl.id +
        ">, yetkili rolü <@&" +
        staff.id +
        ">, kayıtsız rolü <@&" +
        getNoRegistered.id +
        "> olarak ayarlandı. \n```js\nerkek rol: " +
        getBoy.name +
        "\nkız rol: " +
        getGirl.name +
        "\nyetkili rol:" +
        staff.name +
        "\nkayıtsız rol:" +
        getNoRegistered.name +
        "```",
      interaction,
    });
  },
};

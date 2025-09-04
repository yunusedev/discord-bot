import { Events, type Interaction } from "discord.js";
import database from "../database/schema/General";
import { Embed } from "../helpers/Embed/Embed";
export default {
type: "on",
  event: Events.InteractionCreate,
  component: async (i: Interaction) => {
    if (!i.isChatInputCommand()) return;
    if (!i?.guild?.id) return;
    const cmd = i.client.commands.get(i.commandName);
    if (!cmd) return;
    let findGuild = await database.findOne({ guild: i.guild?.id });
    if (!findGuild) {
      const newGuild = new database({
        guild: i.guild?.id,
      });
      await newGuild.save();
    }
    const bot = i.guild.members.me;
    const myRole = bot?.roles.highest;
    const hasHighterRole = i.guild.roles.cache.some(item => item.position > (myRole?.position ?? 0));
    if(hasHighterRole) {
      return await Embed({
        title: "Beni en üste taşı",
        description: "Beni kullanabilmek için benim rolümü en üste koymalısın.",
        interaction:i
      })
    }
    const member = i.guild.members.cache.get(i.user.id);
    if (!member?.permissions.has(cmd.helper.permission)) {
      return Embed({
        title: "Erişim izni bulunamadı",
        description: "Bu komutu kullanman için gerekli erişim izni bulunamadı.",
        interaction: i,
      });
    }

    try {
      await cmd.component(i, i.client, database);
    } catch (e) {
      return console.error(e);
    }
  },
};

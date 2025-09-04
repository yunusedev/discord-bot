import { Events, Message, MessageFlags, TextChannel } from "discord.js";
import { Quick } from "../../database/quick";
export default {
  type: "on",
  event: Events.MessageCreate,
  component: async (message: Message) => {
    if (message.author.bot) return;
    const data = await Quick();
    const getOtocevap: { key: string; value: any }[] = await data.get(
      `${message.guild?.id}.otocevap`
    );
    if (!getOtocevap || !getOtocevap.length || !Array.isArray(getOtocevap))
      return;

    for (const val of getOtocevap) {
      if (message.content.toLowerCase() == val.key.toLowerCase()) {
        if (message.channel instanceof TextChannel) {
          return await message.reply({
            content: val.value,
          });
        }
      }
    }
  },
};

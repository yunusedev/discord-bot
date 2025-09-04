import { ChatInputCommandInteraction, Client, PermissionFlagsBits, SlashCommandBuilder, type Interaction } from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";

export default {
    data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Botun aktif gecikmesini gösterir"),
    helper: {
        open:true,
        permission: PermissionFlagsBits.SendMessages,
        category:"bot"
    },
    component: async (interaction: Interaction & ChatInputCommandInteraction, client: Client,) => {
        return await Embed({
            title: `${client.user?.username}`,
            description: "Aktif pingim aşağıda yazıyor. \n ```js\n"+client.ws.ping+"ms```",
            interaction
        })
    }
}
import { ChatInputCommandInteraction, type Client, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";

export default {
    data: new SlashCommandBuilder()
    .setName("davet")
    .setDescription("Botun sunucuya davet linki"),
    helper: {
        open:true,
        permission: PermissionFlagsBits.SendMessages,
        category: "bot"
    },
    component: async (interaction: ChatInputCommandInteraction, client: Client) => {
        return await Embed({
            title: "Botu sunucunuza davet edin",
            description: "Sunucunuza davet etme linki aşağıda verilmiştir.\n[Davet Et](https://discord.com/oauth2/authorize?client_id="+client?.user?.id+"&permissions=8&scope=bot%20applications.commands)",
            interaction
        })
    }
}   
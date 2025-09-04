import { ChatInputCommandInteraction, Client, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Embed } from "../../helpers/Embed/Embed";
export default {
    data: new SlashCommandBuilder()
    .setName("kayıt-yardım")
    .setDescription("Kayıt yardım menüsü"),
    helper: {
        open:false,
        permission: PermissionFlagsBits.Administrator,
        category:"kayıt"
    },
    component: async (interaction: ChatInputCommandInteraction, client: Client) => {
        const getCategory = client.commands.filter((item:any) => item.helper.category == "kayıt");
        const filterData = getCategory.map((item, key) => {
            const name = key;
            const value = item.description;
            return { name: `/${name}`, value: `${value}`, inline: true } 
        });
        return Embed({
            title: "Kayıt yardım menüsü",
            description: "Kayıt yardım menüsüne hoş geldiniz.",
            fields: filterData,
            showThumbnail:true,
            interaction
        })
    }
}
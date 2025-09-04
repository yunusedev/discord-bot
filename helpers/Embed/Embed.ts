import { ChatInputCommandInteraction, EmbedBuilder, MessageFlags } from "discord.js"
import { color } from "../../configs/config.json"
export const Embed = async ({
    title,
    description,
    showThumbnail = false,
    fields,
    interaction
}: {
    title:string,
    fields?:{name:string,value:string,inline?:boolean}[],
    showThumbnail?:boolean;
    description:string,
    interaction: ChatInputCommandInteraction
}) => {
    const embed = new EmbedBuilder()
    .setAuthor({ name: title, iconURL: interaction.client.user.displayAvatarURL() as string })
    .setColor(color as "White")
    .setDescription(description)
    .setFooter({
        iconURL: interaction.user.displayAvatarURL() as string,
        text: `${interaction.user.username}`,
    })
    .setTimestamp()
    if(showThumbnail) embed.setThumbnail(interaction.client.user.displayAvatarURL())
    if(fields) embed.setFields(fields)
    await interaction.reply({
        embeds: [embed],
        flags: MessageFlags.Ephemeral
    })
}
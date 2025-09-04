import { Events, NewsChannel, TextChannel, type Message, type TextBasedChannel } from "discord.js";

export default {
    type:"on",
    event: Events.MessageCreate,
    component: async (message: Message) => {
        if(message.author.bot) return;
        if(!message.channel) return;
        if(!message.guild?.id) return;
        if(!message.member) return;
        const client = message.client;
        if(message.content == "c!katıl") {
            client.emit(Events.GuildMemberAdd, message.member);
            const ch = message.channel;
            if(ch instanceof TextChannel || ch instanceof NewsChannel || ch.isThread()) {
                ch.send(`katılış eventi tetiklendi.`)
            }
        }
    }
}
import { Client, Events } from "discord.js";

export default {
    type: "once",
    event: Events.ClientReady,
    component: async (client: Client) => {
        console.log(
            `${client?.user?.username as string} | Aktif`
        )
    }
}